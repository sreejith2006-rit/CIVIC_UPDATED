import React from 'react';

const LoadingScreen = () => {
    return (
        <div className="fixed inset-0 bg-[#0f172a] flex flex-col items-center justify-center z-50">
            <div className="animate-fade-in-up flex flex-col items-center">
                {/* Logo */}
                <div className="w-40 h-40 mb-8 relative flex items-center justify-center">
                    {/* Try to load image, hide if fails showing fallback underneath */}
                    <img
                        src="/logo.jpeg"
                        alt="Civic Link Logo"
                        className="w-full h-full object-contain drop-shadow-[0_0_15px_rgba(34,211,238,0.5)] z-10 relative"
                        onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'block'; }}
                    />

                    {/* Fallback SVG Logo (Hidden by default unless img fails) */}
                    <div className="hidden absolute inset-0 text-cyan-500 animate-pulse">
                        <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="50" cy="50" r="45" />
                            <circle cx="50" cy="50" r="35" opacity="0.5" />
                            <circle cx="50" cy="50" r="25" opacity="0.3" />
                            <path d="M50 5 L50 95 M5 50 L95 50" opacity="0.5" />
                            <path d="M18 18 L82 82 M82 18 L18 82" opacity="0.5" />
                        </svg>
                    </div>
                </div>

                {/* App Name */}
                <h1 className="text-4xl font-bold text-white tracking-widest mb-2 font-mono">
                    CIVIC LINK
                </h1>

                {/* Tagline */}
                <p className="text-cyan-400 text-sm tracking-wider mb-8 uppercase">
                    Empowering Citizens, Transforming Cities
                </p>

                {/* Progress Bar */}
                <div className="w-64 h-1 bg-gray-800 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 w-1/2 animate-progress-indeterminate rounded-full"></div>
                </div>
            </div>
        </div>
    );
};

export default LoadingScreen;
