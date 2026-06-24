import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Zap, Terminal, Shield, Crosshair, ArrowRight, Activity } from 'lucide-react';

export default function LandingPage() {
    const navigate = useNavigate();
    const [logLines, setLogLines] = useState([]);

    // Simulates the worker logs for the hero thesis
    useEffect(() => {
        const lines = [
            "[Worker] Started processing job 8f72a for URL: https://vinted.fr/...",
            "[Proxy] Rotating to IP 192.168.1.42 (Frankfurt)",
            "[Scraper] Vinted API responded in 142ms",
            "🎯 STRICT HIT! [Nike Dunk] Size 42.5 • 45.00€",
            "[Discord] Payload dispatched to personal webhook.",
            "⏱️ Cycle complete. Next scan in 20.0s."
        ];

        let currentIndex = 0;
        const interval = setInterval(() => {
            if (currentIndex < lines.length) {
                setLogLines(prev => [...prev, lines[currentIndex]]);
                currentIndex++;
            } else {
                clearInterval(interval);
            }
        }, 800);

        return () => clearInterval(interval);
    }, []);

    return (
        <div className="min-h-screen font-sans text-neutral-300 bg-neutral-950 selection:bg-teal-500/30">
            {/* Navigation */}
            <nav className="flex items-center justify-between px-6 py-6 md:px-12">
                <div className="flex items-center gap-2">
                    <Zap className="w-5 h-5 text-teal-500 fill-teal-500" />
                    <span className="font-bold tracking-tight text-white">gratte.sh</span>
                </div>
                <div className="flex items-center gap-6 text-sm font-medium">
                    <button onClick={() => navigate('/login')} className="transition-colors hover:text-white">
                        Sign in
                    </button>
                    <button
                        onClick={() => navigate('/register')}
                        className="px-4 py-2 text-black transition-colors bg-white rounded-lg hover:bg-neutral-200"
                    >
                        Open dashboard
                    </button>
                </div>
            </nav>

            {/* Hero Section: The Thesis */}
            <main className="px-6 pt-24 pb-32 mx-auto max-w-7xl md:px-12 md:pt-32">
                <div className="grid grid-cols-1 gap-16 lg:grid-cols-2 lg:gap-8 lg:items-center">

                    <div className="max-w-2xl">
                        <h1 className="text-4xl font-black tracking-tighter text-white md:text-6xl/tight">
                            Snipe the market before the page loads.
                        </h1>
                        <p className="mt-6 text-lg leading-relaxed text-neutral-400">
                            Stop competing with millions of users on a slow frontend.
                            Set your strict filters, route through our residential proxy pool,
                            and intercept Vinted drops at the protocol level.
                        </p>
                        <div className="flex flex-col gap-4 mt-10 sm:flex-row">
                            <button
                                onClick={() => navigate('/register')}
                                className="flex items-center justify-center gap-2 px-6 py-3.5 font-bold text-white transition-all bg-teal-600 rounded-xl hover:bg-teal-500 shadow-[0_0_20px_rgba(20,184,166,0.3)] hover:shadow-[0_0_30px_rgba(20,184,166,0.5)]"
                            >
                                Start tracking <ArrowRight className="w-4 h-4" />
                            </button>
                        </div>
                    </div>

                    {/* The Aesthetic Risk: A functional artifact over an illustration */}
                    <div className="relative w-full p-1 border rounded-2xl bg-neutral-900 border-neutral-800">
                        <div className="flex items-center gap-2 px-4 py-3 border-b border-neutral-800 bg-neutral-950/50 rounded-t-xl">
                            <div className="w-3 h-3 bg-red-500 rounded-full" />
                            <div className="w-3 h-3 bg-yellow-500 rounded-full" />
                            <div className="w-3 h-3 bg-green-500 rounded-full" />
                            <span className="ml-2 text-xs font-medium text-neutral-500">worker@gratte.sh: ~</span>
                        </div>
                        <div className="p-6 font-mono text-sm leading-relaxed text-teal-400/80 bg-neutral-950 rounded-b-xl h-80">
                            {logLines.map((line, i) => (
                                <div key={i} className="mb-2 break-all opacity-0 animate-fade-in-up">
                                    <span className="text-neutral-500">{new Date().toISOString().split('T')[1].slice(0, 8)}</span> {line}
                                </div>
                            ))}
                            {logLines.length > 0 && logLines.length < 6 && (
                                <div className="w-2 h-4 mt-1 bg-teal-500 animate-pulse" />
                            )}
                        </div>
                    </div>
                </div>
            </main>

            {/* Features: Naming things by what people control */}
            <section className="px-6 py-24 border-t bg-neutral-900 border-neutral-800 md:px-12">
                <div className="mx-auto max-w-7xl">
                    <div className="grid grid-cols-1 gap-12 md:grid-cols-3">

                        <div className="flex flex-col gap-4">
                            <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-neutral-950 border border-neutral-800">
                                <Terminal className="w-5 h-5 text-white" />
                            </div>
                            <h3 className="text-xl font-bold text-white">Filter the noise</h3>
                            <p className="leading-relaxed text-neutral-400">
                                Don't wake up for false positives. Set strict post-scrape rules for exact brand, specific sizes, and mandatory title keywords. We drop the trash; you only see the steals.
                            </p>
                        </div>

                        <div className="flex flex-col gap-4">
                            <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-neutral-950 border border-neutral-800">
                                <Shield className="w-5 h-5 text-white" />
                            </div>
                            <h3 className="text-xl font-bold text-white">Hide your footprint</h3>
                            <p className="leading-relaxed text-neutral-400">
                                Connect via our rotating residential proxies. We handle the Datadome challenges and session limits automatically so your primary Vinted account stays safe.
                            </p>
                        </div>

                        <div className="flex flex-col gap-4">
                            <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-neutral-950 border border-neutral-800">
                                <Crosshair className="w-5 h-5 text-white" />
                            </div>
                            <h3 className="text-xl font-bold text-white">Direct checkout</h3>
                            <p className="leading-relaxed text-neutral-400">
                                Every notification includes a native app deep-link. Bypass the sluggish web interface and land directly on the checkout screen inside the Vinted app.
                            </p>
                        </div>

                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="px-6 py-12 mx-auto border-t max-w-7xl border-neutral-800/60 md:px-12">
                <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
                    <div className="flex items-center gap-2">
                        <Activity className="w-4 h-4 text-teal-500" />
                        <span className="text-sm font-semibold text-white">gratte.sh</span>
                    </div>
                    <span className="text-sm text-neutral-500">
                        Built for speed. Not affiliated with Vinted.
                    </span>
                </div>
            </footer>

            {/* Minimal inline styles for the terminal animation to keep this a single copy-paste file */}
            <style dangerouslySetInnerHTML={{
                __html: `
                @keyframes fadeInUp {
                    from { opacity: 0; transform: translateY(4px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fade-in-up {
                    animation: fadeInUp 0.2s ease-out forwards;
                }
            `}} />
        </div>
    );
}