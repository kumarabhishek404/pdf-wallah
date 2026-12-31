import { SOCIAL, waLink } from '@pdf-wallah/shared';
import { Icon } from './BrandIcons';

const faqs = [
  {
    q: 'PDF aur physical book me kya farak hai? Galti se dusra to nahi aa jayega?',
    a: 'Exam tab kholne par 4 version tab fix order me milte hain: 1. Hindi Version PDF, 2. English Version PDF, 3. Physical Book Order Hindi Version, 4. Physical Book Order English Medium. PDF wale tab neele rang me hain — unse phone par PDF file milegi, ghar par book nahi aayegi. Physical Book wale tab narangi rang me hain — unse chhapi hui book courier se ghar aayegi, PDF nahi milegi. Har tab ke andar bade aksharon me ye baat likhi bhi hai, har card par warning line aur product code hai.',
  },
  {
    q: 'Hindi Medium aur English Medium kaise chunu? Galat medium aa gaya to?',
    a: 'Version tab me hi medium alag hai: Hindi Version wala tab dabao ge to sab kuch Hindi Medium me dikhega, English Version wala dabao ge to English Medium me. Jo medium aapne chuna hai wahi har card par aur cover par bada-bada likha dikhega. Order bhejne se pehle medium ek baar phir check kar lo.',
  },
  {
    q: 'Subject ke tab kaise kaam karte hain?',
    a: 'Har exam ke subject alag hote hain, isliye subject tab bhi exam ke hisaab se bane hain. Subject chunte hi us subject ke Notes aur Test Series dono ke card cover ke saath dikh jayenge.',
  },
  {
    q: 'Demo kaise milega?',
    a: 'Har card par left side "Demo Dekho" button hai. Use dabate hi owner ki upload ki hui demo PDF khulti hai, taaki kharidne se pehle aap quality khud dekh sako. Free PDF ka wada nahi hai.',
  },
  {
    q: 'Price kitni hai aur payment kaise karna hai?',
    a: 'Har card par Buy button ke paas live price likhi hoti hai. Login karke checkout karo. Payment UPI/card/netbanking Razorpay se owner ke account par hogi. Payment ke baad PDF turant download milti hai.',
  },
  {
    q: 'Physical book kitne din me aur kitne delivery charge par aayegi?',
    a: 'Checkout par address aur PIN daalo. Delivery charge order se pehle dikhega. Admin dispatch/delivered mark karega. Physical book order me PDF nahi milegi.',
  },
  {
    q: 'UPSI Daroga series kab se milegi?',
    a: 'UPSI Daroga Paid Test Series 1 January 2027 se available hogi — 60 sets, 9,600 MCQs, Hindi Medium aur English Medium dono me alag-alag. Abhi Demo PDF dekh sakte ho.',
  },
  {
    q: 'Kya har exam ke har subject me Notes aur Test Series dono milenge?',
    a: 'Haan. Jo bhi exam hai, uske har subject me Notes aur Test Series dono ka content milega — Hindi Version PDF, English Version PDF, Physical Book Order Hindi Version aur Physical Book Order English Medium. Pehle Demo Dekho, phir Buy Karo.',
  },
];

const channels = [
  { href: SOCIAL.telegramMain, icon: 'tg' as const, tone: 'ic-tg', title: 'Telegram — PDF Wallah Notes', sub: '@PDF_Wallah_Notess • 50,000+ students' },
  { href: SOCIAL.telegramTgt, icon: 'tg' as const, tone: 'ic-tg', title: 'Telegram — UP TGT/PGT 2026', sub: '@UPTGT_PGT_2026 • TGT/PGT ke liye khaas' },
  { href: SOCIAL.youtube, icon: 'yt' as const, tone: 'ic-yt', title: 'YouTube — PDF Wallah Notes', sub: '@pdf_wallah_notes • 10,000+ subscribers' },
  { href: SOCIAL.facebook, icon: 'fb' as const, tone: 'ic-fb', title: 'Facebook — PDF Wallah', sub: '10,000+ followers' },
  { href: SOCIAL.whatsappChannel, icon: 'wa' as const, tone: 'ic-wa', title: 'WhatsApp Channel', sub: 'शिक्षक अपडेट्स 🔔 — roz ke updates' },
  { href: SOCIAL.instagram, icon: 'ig' as const, tone: 'ic-ig', title: 'Instagram — PDF Wallah', sub: '@PDF_Wallah_ • 20,000+ followers' },
];

export function HomeFaq() {
  return (
    <>
      <section id="order">
        <div className="wrap">
          <div className="sec-head">
            <div className="rule" />
            <h2>Order <span>kaise karein</span></h2>
            <p>PDF aur physical book ka order alag-alag hai. Neeche apne format wala box dekho — galat format order hone ki gunjaish hi nahi rahegi.</p>
          </div>
          <div className="order-grid">
            <div className="order-box pdf">
              <h3>PDF Order — phone me milegi</h3>
              <p className="ob-sub">Order ke liye ye steps follow karo:</p>
              <ol>
                <li>Login — naam aur WhatsApp number</li>
                <li>Exam, subject, medium aur PDF version chuno</li>
                <li>Card par product code check karo</li>
                <li>Cart me daalo aur payment karo</li>
                <li>Payment ke baad PDF turant download</li>
              </ol>
              <p className="ob-note">Dhyan do: PDF order me ghar par koi book nahi aayegi.</p>
              <a className="btn btn-wa" href="#catalog">Exam Tabs se PDF chuno</a>
            </div>
            <div className="order-box book">
              <h3>Physical Book Order — courier se ghar aayegi</h3>
              <p className="ob-sub">Order ke liye ye details checkout par bharo:</p>
              <ol>
                <li>Poora naam</li>
                <li>Mobile number</li>
                <li>Poora address</li>
                <li>PIN code</li>
                <li>Book ka naam aur product code</li>
                <li>Medium — Hindi Medium ya English Medium</li>
                <li>Kitni copy chahiye</li>
              </ol>
              <p className="ob-note">Delivery charge order se pehle dikhega. Dhyan do: physical book order me PDF nahi milegi, sirf chhapi hui book aayegi.</p>
              <a className="btn btn-orange" href="#catalog">Exam Tabs se book chuno</a>
            </div>
          </div>
          <div className="checklist">
            <h3>Order bhejne se pehle 10 second check kar lo</h3>
            <ul>
              <li>Exam aur subject sahi hai? Jaise UP TGT ka Social Science hi chahiye tha na?</li>
              <li>Medium sahi hai? Hindi Medium chahiye tha ya English Medium?</li>
              <li>Format sahi hai? PDF chahiye tha ya chhapi hui physical book?</li>
              <li>Card par likha product code checkout me dikh raha hai? Code se team ko exact wahi product milega jo aapne chuna hai.</li>
            </ul>
          </div>
        </div>
      </section>

      <section id="channels">
        <div className="wrap">
          <div className="sec-head">
            <div className="rule" />
            <h2>Humse <span>judiye</span> — saare channels</h2>
            <p>Roz ke updates, nayi series ki jaankari aur demo ke liye apne pasand ke platform par follow karo.</p>
          </div>
          <div className="channels">
            {channels.map((channel) => (
              <a key={channel.href} className="chan" href={channel.href} target="_blank" rel="noopener">
                <span className={`ic ${channel.tone}`}><Icon name={channel.icon} /></span>
                <span><b>{channel.title}</b><span>{channel.sub}</span></span>
                <span className="go" aria-hidden="true">→</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="wrap">
          <div className="trust">
            <div>
              <h3>Students ka bharosa hi hamari pehchan hai</h3>
              <p>Telegram par 50,000 se zyada students PDF Wallah se jude hain. UP TGT Social Science Paid Batch 2026 ke students ke reviews bhi available hain — kul 134 students ne apna review diya hai.</p>
              <p>Reviews dekhna chahte ho ya batch ke baare me jaanna chahte ho, to WhatsApp par message karo, team aapko bhej degi.</p>
            </div>
            <div>
              <div className="big">134<span>+</span></div>
              <p style={{ margin: '4px 0 16px' }}>student reviews, UP TGT Social Science Paid Batch 2026</p>
              <a className="btn btn-orange" href={waLink('Namaste, mujhe UP TGT Social Science Paid Batch 2026 ke student reviews dekhne hain.')} target="_blank" rel="noopener">
                <Icon name="wa" /> Reviews ke liye WhatsApp karo
              </a>
            </div>
          </div>
        </div>
      </section>

      <section id="faq">
        <div className="wrap">
          <div className="sec-head">
            <div className="rule" />
            <h2>Aksar poochhe jaane wale <span>sawal</span></h2>
          </div>
          <div className="faq">
            {faqs.map((item) => (
              <details key={item.q}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
