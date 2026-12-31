'use client';

import { SOCIAL } from '@pdf-wallah/shared';
import { CatalogBrowser } from '@/components/CatalogBrowser';
import { HomeFaq } from '@/components/HomeFaq';
import { Icon } from '@/components/BrandIcons';

const exams = [
  'UPPCS', 'Assistant Professor', 'UP TGT', 'UP PGT', 'NVS', 'KVS', 'DSSSB', 'BPSC TRE',
  'TET', 'Super TET', 'CTET', 'SSC', 'UPSI Daroga', 'UP Constable', 'Group D', 'Railway NTPC', 'SSSC',
];

export default function HomePage() {
  return (
    <main id="top">
      <div className="hero">
        <div className="wrap hero-in">
          <div>
            <h1>Apna <span className="nv">exam chuno</span>, <span className="hl">subject chuno</span> — sahi version, bina galti ke</h1>
            <p className="lead">Har exam ka alag tab hai. Exam kholte hi 4 bade tab is order me milenge: pehle <strong>Hindi Version — PDF</strong>, phir <strong>English Version — PDF</strong>, phir <strong>Physical Book Order — Hindi Version</strong>, aur phir <strong>Physical Book Order — English Medium</strong>. Har tab ke andar us exam ke subject-wise tab hain, aur <strong>har exam ke har subject me Notes aur Test Series dono</strong> ke card alag-alag cover ke saath milenge — notes se lekar test series tak, sab kuch yahi hai.</p>
            <div className="cta-row">
              <a className="btn btn-orange" href="#catalog">Exam Tabs Dekho</a>
              <a className="btn btn-tg" href={SOCIAL.telegramMain} target="_blank" rel="noopener">
                <Icon name="tg" /> Telegram Join Karo
              </a>
            </div>
            <div className="stats" aria-label="PDF Wallah audience">
              <div className="stat"><b>50,000+</b><span>Telegram students</span></div>
              <div className="stat"><b>20,000+</b><span>Instagram</span></div>
              <div className="stat"><b>10,000+</b><span>Facebook</span></div>
              <div className="stat"><b>10,000+</b><span>YouTube</span></div>
            </div>
          </div>
          <div className="steps">
            <h2>Sahi product lene ke 4 step</h2>
            <ol>
              <li><div><b>Exam ka tab chuno</b><span>UP TGT, UP PGT, BPSC TRE, UPPCS, SSSC, UPSI Daroga — jo exam aapka hai, wahi tab dabao.</span></div></li>
              <li><div><b>Version chuno — order fix hai</b><span>1. Hindi Version PDF, 2. English Version PDF, 3. Physical Book Hindi, 4. Physical Book English. PDF aur chhapi book alag rang me saaf dikhenge.</span></div></li>
              <li><div><b>Subject ka tab chuno</b><span>TGT me Social Science, Science, Hindi, English jaise har subject ka alag tab hai. Har exam ke subject usi exam ke hisaab se diye hain.</span></div></li>
              <li><div><b>Notes ya Test Series — Demo dekho, phir Buy karo</b><span>Har subject me Notes aur Test Series dono hain, dono ke card alag cover ke saath milenge. Buy button ke paas price ki jaankari bhi likhi hai, pehle demo, phir order.</span></div></li>
            </ol>
          </div>
        </div>
      </div>

      <div className="ticker" aria-label="Exams jin ke liye taiyaari hoti hai">
        <div className="ticker-track">
          {[...exams, ...exams].map((name, i) => (
            <span key={`${name}-${i}`}>{name}</span>
          ))}
        </div>
      </div>

      <section id="catalog">
        <div className="wrap">
          <div className="sec-head">
            <div className="rule" />
            <h2>Exam <span>Tabs</span> — subject-wise Notes &amp; Test Series</h2>
            <p>Pehle apna exam chuno. Phir 4 version tab is fix order me milenge — <strong>1. Hindi Version PDF, 2. English Version PDF, 3. Physical Book Order Hindi Version, 4. Physical Book Order English Medium</strong>. Uske baad subject ka tab chuno. <strong>Jo bhi exam hai, uske har subject me Notes aur Test Series dono ka content milega</strong> — chaaro version me, dono ke card cover ke saath.</p>
          </div>
          <CatalogBrowser />
        </div>
      </section>

      <HomeFaq />
    </main>
  );
}
