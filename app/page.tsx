import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="wlp-page">
      <div className="wlp-glow" />
      <div className="wlp-wrap">
        <div className="wlp-nav">
          <div className="wlp-brand">
            <svg width="24" height="20" viewBox="0 0 40 32" fill="none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="logoGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#9DB8FF" />
                  <stop offset="100%" stopColor="#2B4CFF" />
                </linearGradient>
              </defs>
              <path d="M14 0L4 32H0L10 0H14Z" fill="url(#logoGrad)" />
              <path d="M28 0L18 32H14L24 0H28Z" fill="url(#logoGrad)" />
            </svg>
            <span className="wlp-logo">WL PASS</span>
          </div>
          <Link href="/check" className="wlp-navbtn">
            Check my wallet
          </Link>
        </div>

        <div className="wlp-hero">
          <div className="wlp-badge wlp-fade wlp-d1">
            <span className="wlp-dot" />
            Creator-verified whitelist
          </div>
          <h1 className="wlp-h1 wlp-fade wlp-d2">
            Know you are in
            <br />
            before <span className="wlp-accent-text">mint day</span>
          </h1>
          <p className="wlp-sub wlp-fade wlp-d3">
            <span className="wlp-lead">A creator picks their whitelist.</span>
            You get an instant answer straight from their own list, checked against your wallet address, no DMs and no guessing until the mint goes live.
          </p>
          <div className="wlp-btnrow wlp-fade wlp-d4">
            <Link href="/connect" className="wlp-btn wlp-primary">
              Apply as a creator
            </Link>
            <Link href="/signin" className="wlp-btn wlp-secondary">
              Sign in as creator
            </Link>
          </div>
        </div>

        <div className="wlp-feats">
          <div className="wlp-feat">
            <div className="wlp-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M12 2v20M2 12h20" strokeLinecap="round" />
                <circle cx="12" cy="12" r="9" />
              </svg>
            </div>
            <div className="wlp-feat-t">No gambling</div>
            <div className="wlp-feat-d">A clear yes or no, straight away. That is your confirmation, nothing else needed.</div>
          </div>
          <div className="wlp-feat">
            <div className="wlp-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M3 7l9 6 9-6M4 5h16a1 1 0 011 1v12a1 1 0 01-1 1H4a1 1 0 01-1-1V6a1 1 0 011-1z" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div className="wlp-feat-t">No DMs, ever</div>
            <div className="wlp-feat-d">Your status only ever shows up here. Anyone messaging you about it is a scam.</div>
          </div>
          <div className="wlp-feat">
            <div className="wlp-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <circle cx="11" cy="11" r="7" />
                <path d="M21 21l-4.35-4.35" strokeLinecap="round" />
              </svg>
            </div>
            <div className="wlp-feat-t">Straight from the source</div>
            <div className="wlp-feat-d">Checked directly against the list the creator submitted, not a screenshot or a second-hand reply.</div>
          </div>
        </div>
        
      <div className="wlp-fade" style={{ animationDelay: ".9s", textAlign: "center", paddingBottom: 30 }}>
          <a href="/collections" style={{ fontSize: 13, color: "#9A9AA0", textDecoration: "none" }}>
            Browse live collections
          </a>
        </div>
      </div>

      <style>{`
        *, *::before, *::after { box-sizing: border-box; }
        html, body { overflow-x: hidden; margin: 0; }
        .wlp-page { position: relative; background: #FAFAFB; min-height: 100vh; overflow-x: hidden; width: 100%; }
        .wlp-glow { position: absolute; width: 480px; height: 480px; border-radius: 50%; background: radial-gradient(circle, rgba(43,76,255,0.14) 0%, rgba(43,76,255,0) 70%); top: -200px; right: -160px; pointer-events: none; z-index: 0; }
        .wlp-wrap { width: 100%; max-width: 1040px; margin: 0 auto; padding: 20px 20px 0; position: relative; z-index: 1; }
        .wlp-nav { display: flex; align-items: center; justify-content: space-between; padding: 12px 12px 12px 22px; border-radius: 999px;
          background: rgba(255,255,255,0.55); backdrop-filter: blur(16px) saturate(160%); -webkit-backdrop-filter: blur(16px) saturate(160%);
          border: 1px solid rgba(255,255,255,0.6);
          box-shadow: 0 1px 1px rgba(255,255,255,0.8) inset, 0 1px 2px rgba(10,10,20,0.04), 0 8px 24px rgba(10,10,20,0.08); margin-bottom: 8px; }
        .wlp-brand { display: flex; align-items: center; gap: 10px; }
        .wlp-logo { font-family: 'Space Grotesk', sans-serif; font-weight: 700; font-size: 16px; letter-spacing: 0.5px; color: #121225; }
        .wlp-navbtn { font-size: 13px; font-weight: 700; color: #fff; background: #121225; text-decoration: none; padding: 10px 18px; border-radius: 999px; font-family: 'Space Grotesk', sans-serif; -webkit-tap-highlight-color: transparent; display: inline-block; }
        .wlp-hero { padding: 68px 22px 44px; text-align: center; display: flex; flex-direction: column; align-items: center; }
        .wlp-fade { opacity: 0; transform: translateY(14px); animation: wlp-fadeUp .7s ease forwards; }
        .wlp-d1 { animation-delay: .05s; } .wlp-d2 { animation-delay: .2s; } .wlp-d3 { animation-delay: .35s; } .wlp-d4 { animation-delay: .5s; }
        @keyframes wlp-fadeUp { to { opacity: 1; transform: translateY(0); } }
        .wlp-badge { display: inline-flex; align-items: center; gap: 7px; font-size: 12px; font-weight: 600; color: #2B4CFF; background: #fff; border: 1px solid rgba(43,76,255,0.18); padding: 7px 14px; border-radius: 999px; margin-bottom: 24px; box-shadow: 0 2px 8px rgba(43,76,255,0.08); }
        .wlp-dot { width: 6px; height: 6px; border-radius: 50%; background: #2B4CFF; animation: wlp-pulse 1.8s ease-in-out infinite; }
        @keyframes wlp-pulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: .5; transform: scale(0.8); } }
        .wlp-h1 { font-family: 'Space Grotesk', sans-serif; font-weight: 700; letter-spacing: -0.025em; font-size: clamp(34px, 7vw, 54px); line-height: 1.08; margin: 0 auto; color: #121225; max-width: 680px; width: 100%; text-align: center; }
        .wlp-accent-text { color: #2B4CFF; }
        .wlp-sub { font-size: 16px; line-height: 1.65; color: #5B5B68; margin: 22px auto 28px; max-width: 440px; width: 100%; text-align: center; }
        .wlp-lead { display: block; color: #121225; font-weight: 600; margin-bottom: 6px; }
        .wlp-btnrow { display: flex; flex-wrap: wrap; gap: 12px; justify-content: center; }
        .wlp-btn { font-family: 'Space Grotesk', sans-serif; font-weight: 700; font-size: 14px; padding: 16px 26px; border-radius: 999px; cursor: pointer; border: 1px solid transparent; text-align: center; transition: transform .12s ease, box-shadow .12s ease; -webkit-tap-highlight-color: transparent; user-select: none; text-decoration: none; display: inline-block; }
        .wlp-primary { background: #2B4CFF; color: #fff; box-shadow: 0 8px 20px rgba(43,76,255,0.28); }
        .wlp-primary:active { transform: scale(0.96); box-shadow: 0 4px 10px rgba(43,76,255,0.3); }
        .wlp-secondary { background: #fff; color: #121225; border-color: #E7E7EA; }
        .wlp-secondary:active { transform: scale(0.96); background: #FAFAFB; }
        .wlp-feats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin: 50px 22px 56px; }
        .wlp-feat { opacity: 0; transform: translateY(14px); animation: wlp-fadeUp .7s ease forwards; background: #fff; padding: 22px; border-radius: 16px; box-shadow: 0 1px 2px rgba(10,10,20,0.04), 0 10px 28px rgba(10,10,20,0.06); text-align: center; display: flex; flex-direction: column; align-items: center; transition: transform .15s ease, box-shadow .15s ease; -webkit-tap-highlight-color: transparent; }
        .wlp-feat:nth-child(1) { animation-delay: .6s; }
        .wlp-feat:nth-child(2) { animation-delay: .7s; }
        .wlp-feat:nth-child(3) { animation-delay: .8s; }
        .wlp-feat:active { transform: translateY(-2px) scale(0.99); box-shadow: 0 14px 30px rgba(10,10,20,0.09); }
        .wlp-icon { width: 38px; height: 38px; border-radius: 10px; background: rgba(43,76,255,0.08); display: flex; align-items: center; justify-content: center; margin-bottom: 14px; color: #2B4CFF; }
        .wlp-feat-t { font-size: 14px; font-weight: 600; margin: 0 0 6px; color: #121225; }
        .wlp-feat-d { font-size: 13px; line-height: 1.55; color: #5B5B68; }
        @media (max-width: 700px) {
          .wlp-feats { grid-template-columns: 1fr; }
          .wlp-glow { width: 340px; height: 340px; top: -150px; right: -120px; }
        }
      `}</style>
    </div>
  );
}
