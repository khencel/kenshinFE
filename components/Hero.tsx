import { ArrowRight } from "lucide-react";

interface HeroProps {
  title?: string;
  subtitle?: string;
  description?: string;
  haveButton?: boolean;
  height?: string;
}

export default function Hero({ title, subtitle, description, haveButton, height }: HeroProps) {
  return (
    <section id="home" className="hero" style={{ height }}>

      <div className="photo fill" style={{ backgroundImage: "url('/205fd7ce-0a9b-414f-ad0d-d9b6a0ffa0e8.png')" }} aria-hidden />
      <div className="fill overlay-hero" aria-hidden />
      <div className="fade-bottom" aria-hidden />

      <div className="container k-container">
        <div className="hero-inner">
          {/* Vertical kanji + seal */}
          <div className="d-none d-sm-flex flex-column align-items-center gap-3">
            <div className="d-flex flex-column font-jp text-gold" style={{ fontSize: 28, lineHeight: 1.15 }}>
              <span>居</span>
              <span>酒</span>
              <span>屋</span>
            </div>
            <div className="seal">
              <span className="font-jp vertical">剣心</span>
            </div>
          </div>

          <div style={{ maxWidth: 560 }}>
            <p className="eyebrow">{title}</p>
            <h1>
              {subtitle}
            </h1>
            <p className="mt-4 mb-0 fs-6" style={{ maxWidth: 380, fontSize: 14, lineHeight: 1.7, opacity: 0.85 }}>
              {description}
            </p>
            {haveButton && (
              <a href="#menu" className="btn-kenshin mt-4">
                Explore Our Menu <ArrowRight size={14} />
              </a>
            )}
           
          </div>
        </div>
      </div>
    </section>
  );
}
