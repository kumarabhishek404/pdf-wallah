import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ChatService {
  constructor(private readonly prisma: PrismaService) {}

  async answer(message: string) {
    const q = message.toLowerCase();
    const exams = await this.prisma.exam.findMany({ where: { visible: true } });
    const examHit = exams.find((exam) => q.includes(exam.name.toLowerCase()) || q.includes(exam.slug.replace(/-/g, ' ')));
    const subjects = examHit
      ? await this.prisma.subject.findMany({ where: { examId: examHit.id, visible: true } })
      : [];
    const subjectHit = subjects.find((subject) => q.includes(subject.name.toLowerCase()));
    const leftover = examHit ? q.replace(examHit.name.toLowerCase(), '').replace(/\b(price|kitni|kitna|daam|cost|hai|ki|ka|ke)\b/g, ' ').trim() : message.trim();
    const products = await this.prisma.product.findMany({
      where: {
        visible: true,
        pricePaise: { not: null },
        ...(examHit ? { examId: examHit.id } : {}),
        ...(subjectHit ? { subjectId: subjectHit.id } : {}),
        ...(!subjectHit && leftover.length >= 2
          ? {
              OR: [
                { title: { contains: leftover, mode: 'insensitive' } },
                { productCode: { contains: leftover, mode: 'insensitive' } },
                { subject: { name: { contains: leftover, mode: 'insensitive' } } },
              ],
            }
          : {}),
      },
      include: { exam: true, subject: true },
      take: 8,
      orderBy: { title: 'asc' },
    });
    const priced = products.length
      ? products
      : examHit
        ? await this.prisma.product.findMany({
            where: { visible: true, pricePaise: { not: null }, examId: examHit.id },
            include: { exam: true, subject: true },
            take: 5,
            orderBy: { title: 'asc' },
          })
        : [];

    if (/free|muft|फ्री/.test(q)) {
      return {
        reply:
          'PDF Wallah par koi free PDF ka wada nahi hai. Har card par Demo Dekho se demo PDF khulti hai, aur poori PDF payment ke baad milti hai. UPSI Daroga series ke liye bhi sirf demo PDF hai.',
      };
    }
    if (/demo/.test(q)) {
      return {
        reply:
          'Har Notes aur Test Series card par Demo Dekho button hai. Usse owner ki upload ki hui demo PDF khulti hai. Demo dekhne ke baad Buy Karo se order kar sakte ho.',
      };
    }
    if (/pdf kaise|download|kaise milegi/.test(q)) {
      return {
        reply:
          'Hindi Version PDF ya English Version PDF tab chuno. Payment safal hote hi PDF turant download milti hai. Download ki limit aur expiry account/order page par dikhegi. PDF order me ghar par book nahi aati.',
      };
    }
    if (/book|physical|courier|delivery/.test(q)) {
      const delivery = await this.prisma.siteSetting.findUnique({ where: { key: 'deliveryPaise' } });
      const rupees = Number(delivery?.value || 0) / 100;
      return {
        reply: `Physical Book Order Hindi ya English tab se chhapi hui book order hoti hai. Checkout par poora address aur PIN zaroori hai. Delivery charge abhi ₹${rupees} hai. Physical book order me PDF nahi milti.`,
      };
    }
    if (/medium|hindi|english/.test(q)) {
      return {
        reply:
          'Har exam ke 4 tab fix order me hain: 1) Hindi Version PDF, 2) English Version PDF, 3) Physical Book Hindi, 4) Physical Book English. Jo medium chahiye wahi tab chuno. Card par medium bada likha hota hai.',
      };
    }
    if (/price|kitna|daam|cost/.test(q)) {
      if (!priced.length) {
        return {
          reply:
            'Price owner admin panel se set karta hai. Abhi kisi product ki live price nahi dikh rahi. Galat/nakli price nahi bataunga. WhatsApp 8299591649 par confirm kar sakte ho.',
        };
      }
      const lines = priced
        .slice(0, 5)
        .map((p) => `${p.title} (${p.productCode}): ₹${(p.pricePaise || 0) / 100}`)
        .join(' | ');
      return { reply: `Live catalog se prices: ${lines}. Har card par Buy ke paas asli price likhi hoti hai.` };
    }
    if (/order|buy|payment|upi|razorpay/.test(q)) {
      return {
        reply:
          'Buy Karo dabao, login karke cart/checkout karo. PDF order me naam aur WhatsApp, physical book me address + PIN + quantity chahiye. Payment UPI/card/netbanking Razorpay se hogi, owner ke account par.',
      };
    }

    if (examHit) {
      return {
        reply: `${examHit.name} ka tab kholo. Phir 4 version tab, phir subject, phir Notes aur Test Series dono card dikhenge. Search box se bhi exam/subject dhoondh sakte ho.`,
      };
    }

    return {
      reply:
        'Main PDF Wallah help hoon. Demo, PDF download, physical book order, Hindi/English medium aur live price ke baare me pooch sakte ho. Main catalog ke asli data se hi jawab dunga. WhatsApp: 8299591649.',
    };
  }
}
