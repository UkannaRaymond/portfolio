import "@fontsource/anton";
import "@fontsource/caveat/400.css";
import "@fontsource/caveat/700.css";

// The notebook home page has its own chrome (floating nav, torn bands, big footer).
export default function HomeLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <div className="nb min-h-screen bg-paper text-ink">{children}</div>;
}
