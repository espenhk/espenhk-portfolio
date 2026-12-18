import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { ThemeProvider, useTheme } from "@/context/ThemeContext";

function NotFoundContent() {
  const { theme, palette: p } = useTheme();

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "40px 24px",
        background: p.pageBg,
        color: p.fg,
        fontFamily: theme.fonts.sans,
        textAlign: "center",
      }}
    >
      <div style={{ maxWidth: 480 }}>
        <p
          style={{
            margin: 0,
            fontFamily: theme.fonts.mono,
            fontSize: "0.8rem",
            letterSpacing: "0.15em",
            textTransform: "uppercase",
            color: p.accentInk,
          }}
        >
          Error 404
        </p>
        <h1
          style={{
            margin: "12px 0 16px",
            fontFamily: theme.fonts.display,
            fontSize: "clamp(2rem, 6vw, 3rem)",
            lineHeight: 1.15,
            color: p.fg,
          }}
        >
          Page not found
        </h1>
        <p style={{ margin: "0 0 32px", color: p.fg2, lineHeight: 1.6 }}>
          There is nothing at this address. It may have moved, or the link may be mistyped.
        </p>
        <Link
          to="/"
          style={{
            display: "inline-flex",
            alignItems: "center",
            minHeight: 44,
            padding: "12px 28px",
            borderRadius: theme.radii.md,
            background: p.ctaBg,
            color: p.ctaInk,
            fontWeight: 600,
            fontSize: "0.9rem",
            textDecoration: "none",
          }}
        >
          Back to the home page
        </Link>
      </div>
    </main>
  );
}

const NotFound = () => (
  <ThemeProvider>
    <Helmet>
      <title>Page not found — Espen H. Kristensen</title>
      <meta name="robots" content="noindex" />
    </Helmet>
    <NotFoundContent />
  </ThemeProvider>
);

export default NotFound;
