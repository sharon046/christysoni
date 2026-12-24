import portrait from '../images/WhatsApp Image 2026-12-21 at 7.54.57 PM.jpeg'

// Clip the photo at its native resolution so the same silhouette scales with the layout.
export default function HeroPortrait() {
  return (
    <div className="hero-portrait">
      <div className="portrait-light" />
      <div className="profile-cutout">
        <svg viewBox="-20 147 800 925" role="img" aria-label="Christy Soni smiling">
          <defs>
            <clipPath id="portrait-outline">
              <path d="M77 626 Q72 611 82 590 L81 588 L86 572 Q85 549 114 516
                Q151 477 157 443 Q169 397 190 357 Q204 331 214 308
                Q235 267 267 244 Q302 218 351 201 L358 198 L357 193 L364 198
                Q383 190 403 197 Q429 201 449 215 C498 245 540 298 553 353
                Q562 384 554 405 C577 431 586 457 595 478 Q613 500 606 518
                L612 527 L610 540 L621 553 L618 558 L633 569 Q644 599 624 623
                Q621 640 600 658 L598 670 Q589 690 600 706 L605 720 L603 734
                Q612 740 607 758 L611 776 L602 803 L606 822 Q622 847 626 884
                Q646 927 648 958 Q656 993 667 1044 Q669 1096 682 1168 L694 1280
                H293 Q243 1201 250 1162 Q246 1141 226 1119 L229 1069 Q216 1050 213 1038
                L185 994 Q175 974 173 945 Q160 921 178 873 Q145 880 130 854
                L112 824 Q98 817 100 793 L96 776 L91 773 Q75 753 85 713
                L98 694 Q105 670 97 653 L88 648 L87 639 Z"/>
            </clipPath>
          </defs>
          <image href={portrait} width="960" height="1280" clipPath="url(#portrait-outline)"/>
        </svg>
      </div>
      <svg className="glisten" viewBox="0 0 100 100" aria-hidden="true">
        <path fill="currentColor" d="M50 0C53 41 59 47 100 50C59 53 53 59 50 100C47 59 41 53 0 50C41 47 47 41 50 0Z"/>
      </svg>
    </div>
  )
}
