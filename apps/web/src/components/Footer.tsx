import Image from 'next/image';
import Link from 'next/link';
import { BRAND, SOCIAL, waLink } from '@pdf-wallah/shared';

export function Footer() {
  return (
    <footer id="contact">
      <div className="wrap foot-in">
        <div>
          <div className="foot-brand">
            <Image src="/logo.jpg" alt="PDF Wallah logo" width={42} height={42} />
            <b>PDF <span className="o">Wallah</span> | Prayagraj</b>
          </div>
          <p>Exam-wise, subject-wise PDF notes, test series aur physical books — Hindi Version PDF, English Version PDF, Physical Book Hindi aur English, sab alag-alag tabs me, taaki galti se dusra na le lo.</p>
          <p><strong style={{ color: '#fff' }}>{BRAND.domain}</strong></p>
        </div>
        <div>
          <h4>Contact aur Order</h4>
          <ul className="foot-links">
            <li><a href={waLink('Namaste, mujhe PDF Wallah ki jaankari chahiye.')} target="_blank" rel="noopener">WhatsApp Team: {BRAND.whatsapp}</a></li>
            <li><a href={SOCIAL.whatsappChannel} target="_blank" rel="noopener">WhatsApp Channel: शिक्षक अपडेट्स 🔔</a></li>
            <li><Link href="/#catalog">Exam Tabs — Notes &amp; Test Series</Link></li>
            <li><Link href="/#order">Order Kaise Karein</Link></li>
          </ul>
        </div>
        <div>
          <h4>Follow Karo</h4>
          <ul className="foot-links">
            <li><a href={SOCIAL.telegramMain} target="_blank" rel="noopener">Telegram — @PDF_Wallah_Notess</a></li>
            <li><a href={SOCIAL.telegramTgt} target="_blank" rel="noopener">Telegram — @UPTGT_PGT_2026</a></li>
            <li><a href={SOCIAL.youtube} target="_blank" rel="noopener">YouTube — @pdf_wallah_notes</a></li>
            <li><a href={SOCIAL.facebook} target="_blank" rel="noopener">Facebook — PDF Wallah</a></li>
            <li><a href={SOCIAL.instagram} target="_blank" rel="noopener">Instagram — @PDF_Wallah_</a></li>
          </ul>
        </div>
      </div>
      <div className="wrap foot-bottom">© PDF Wallah | Prayagraj • {BRAND.domain} • WhatsApp: {BRAND.whatsapp}</div>
    </footer>
  );
}
