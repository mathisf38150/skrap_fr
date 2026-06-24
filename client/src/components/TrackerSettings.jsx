import { useState, useEffect, useRef } from 'react';
import { Key, Plus, Trash2, Tag, Search, MessageSquare, Settings2, ListPlus, List, SlidersHorizontal, ChevronDown, ChevronUp, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import useStore from '../store/useStore';
import { API_URL, getAuthHeaders } from '../services/api';

export default function TrackerSettings({ userId }) {
    const [activeTab, setActiveTab] = useState('add');

    // Form States
    const [trackerName, setTrackerName] = useState('');
    const [searchText, setSearchText] = useState('');
    const [cookieInput, setCookieInput] = useState('');
    const [cookiePreview, setCookiePreview] = useState('');
    const [cookieTouched, setCookieTouched] = useState(false);
    const [minPrice, setMinPrice] = useState('');
    const [maxPrice, setMaxPrice] = useState('');

    // Strict Filter States
    const [searchTitle, setSearchTitle] = useState('');
    const [targetBrand, setTargetBrand] = useState('');
    const [targetSize, setTargetSize] = useState('');

    // Settings States
    const [useProxy, setUseProxy] = useState(true);
    const [discordWebhook, setDiscordWebhook] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [isSavingProxy, setIsSavingProxy] = useState(false);
    const isInitialProxyLoad = useRef(true);

    // UX Toggles for Progressive Disclosure
    const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
    const [showAdvancedSettings, setShowAdvancedSettings] = useState(false);

    // Global state
    const { watchlist, setWatchlist, setCookieDead } = useStore();

    useEffect(() => {
        if (!userId) return;
        const fetchSettings = async () => {
            try {
                const settingsRes = await fetch(`${API_URL}/api/settings`, { headers: getAuthHeaders() });
                if (settingsRes.ok) {
                    const data = await settingsRes.json();
                    setUseProxy(data.useProxy);
                    setCookiePreview(data.cookiePreview || '');
                    setDiscordWebhook(data.discordWebhook || '');
                    setCookieTouched(false);
                }
            } finally {
                isInitialProxyLoad.current = false;
            }
        };
        fetchSettings();
    }, [userId]);

    const saveUseProxy = async (value) => {
        setUseProxy(value);
        if (isInitialProxyLoad.current) return;
        setIsSavingProxy(true);
        const toastId = toast.loading('Updating network settings...');

        try {
            const res = await fetch(`${API_URL}/api/settings`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
                body: JSON.stringify({ userId, useProxy: value, discordWebhook })
            });
            if (res.ok) toast.success('Network settings saved.', { id: toastId });
            else toast.error('Failed to update network settings.', { id: toastId });
        } catch (err) {
            toast.error('Network error.', { id: toastId });
        } finally {
            setIsSavingProxy(false);
        }
    };

    const handleSaveSettings = async (e) => {
        e.preventDefault();
        const toastId = toast.loading('Securing your setup...');
        const cookieValue = cookieTouched ? cookieInput : undefined;

        try {
            const res = await fetch(`${API_URL}/api/settings`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
                body: JSON.stringify({ userId, cookie: cookieValue, useProxy, discordWebhook: discordWebhook.trim() || null })
            });

            if (res.ok) {
                if (cookieTouched && cookieInput) setCookiePreview(cookieInput.slice(0, 30));
                setCookieInput('');
                setCookieTouched(false);
                setCookieDead(false);
                toast.success('Settings saved successfully!', { id: toastId });
            } else {
                toast.error('Failed to save settings.', { id: toastId });
            }
        } catch (err) {
            toast.error('Network error.', { id: toastId });
        }
    };

    const handleAddKeyword = async (e) => {
        e.preventDefault();
        if (!searchText.trim()) {
            toast.error('Please enter what you are looking for.');
            return;
        }

        try {
            const res = await fetch(`${API_URL}/api/keywords`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
                body: JSON.stringify({
                    userId,
                    trackerName: trackerName.trim() || null,
                    searchText: searchText.trim(),
                    minPrice: minPrice || null,
                    maxPrice: maxPrice || null,
                    searchTitle: searchTitle.trim() || null,
                    targetBrand: targetBrand.trim() || null,
                    targetSize: targetSize.trim() || null
                })
            });

            if (res.ok) {
                const newKeyword = await res.json();
                setWatchlist([...watchlist, newKeyword]);
                
                // Reset form
                setTrackerName(''); setSearchText(''); setMinPrice(''); setMaxPrice('');
                setSearchTitle(''); setTargetBrand(''); setTargetSize('');
                setShowAdvancedFilters(false);
                
                toast.success(`Started tracking: ${searchText}`);
                setActiveTab('watchlist');
            } else {
                toast.error('Failed to add tracker.');
            }
        } catch (err) {
            toast.error('Network error.');
        }
    };

    const deleteKeyword = async (id) => {
        try {
            const res = await fetch(`${API_URL}/api/keywords/${id}?userId=${userId}`, {
                method: 'DELETE',
                headers: getAuthHeaders()
            });
            if (res.ok) {
                setWatchlist(watchlist.filter(kw => kw.id !== id));
                toast.success('Tracker removed.');
            }
        } catch (err) {
            toast.error('Failed to remove tracker.');
        }
    };

    const handleGenerateCookie = async () => {
        setIsGenerating(true);
        try {
            const response = await fetch(`${API_URL}/api/settings/generate-cookie`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', ...getAuthHeaders() }
            });
            const data = await response.json();
            if (response.ok) {
                toast.success('Connection established!');
                if (data.cookie) {
                    setCookiePreview(data.cookie.slice(0, 30));
                    setCookieInput('');
                    setCookieTouched(false);
                }
            } else {
                toast.error('Failed to connect to Vinted.');
            }
        } catch (error) {
            toast.error('Network error.');
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <div className="max-w-3xl space-y-8">
            {/* Soft, Premium Navigation Tabs */}
            <div className="flex p-1.5 space-x-1 border shadow-sm rounded-2xl bg-neutral-900/40 border-neutral-800/60 backdrop-blur-md">
                <button
                    onClick={() => setActiveTab('add')}
                    className={`flex items-center justify-center flex-1 gap-2 py-3 px-4 text-sm font-semibold rounded-xl transition-all duration-300 ${activeTab === 'add'
                        ? 'bg-teal-500 text-neutral-950 shadow-md scale-[0.98]'
                        : 'text-neutral-400 hover:text-white hover:bg-neutral-800/50'
                        }`}
                >
                    <ListPlus className="w-4 h-4" /> New Tracker
                </button>
                <button
                    onClick={() => setActiveTab('watchlist')}
                    className={`flex items-center justify-center flex-1 gap-2 py-3 px-4 text-sm font-semibold rounded-xl transition-all duration-300 ${activeTab === 'watchlist'
                        ? 'bg-teal-500 text-neutral-950 shadow-md scale-[0.98]'
                        : 'text-neutral-400 hover:text-white hover:bg-neutral-800/50'
                        }`}
                >
                    <List className="w-4 h-4" /> Watchlist <span className="px-2 py-0.5 ml-1 text-xs bg-black/20 rounded-full">{watchlist.length}</span>
                </button>
                <button
                    onClick={() => setActiveTab('settings')}
                    className={`flex items-center justify-center flex-1 gap-2 py-3 px-4 text-sm font-semibold rounded-xl transition-all duration-300 ${activeTab === 'settings'
                        ? 'bg-teal-500 text-neutral-950 shadow-md scale-[0.98]'
                        : 'text-neutral-400 hover:text-white hover:bg-neutral-800/50'
                        }`}
                >
                    <Settings2 className="w-4 h-4" /> Settings
                </button>
            </div>

            {/* Tab Content */}
            <div className="min-h-[400px]">

                {/* --- SETTINGS TAB --- */}
                {activeTab === 'settings' && (
                    <div className="p-8 border shadow-lg rounded-3xl border-neutral-800/60 bg-neutral-900/40 animate-in fade-in slide-in-from-bottom-2 duration-300">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-teal-500/10 rounded-xl">
                                <ShieldCheck className="w-6 h-6 text-teal-400" />
                            </div>
                            <h2 className="text-xl font-bold text-white">Account Connection</h2>
                        </div>
                        
                        <form onSubmit={handleSaveSettings} className="flex flex-col gap-8">
                            <div className="flex flex-col gap-4">
                                <div>
                                    <label className="block mb-2 text-sm font-medium text-neutral-300">Vinted Access Token</label>
                                    <p className="mb-3 text-xs text-neutral-500">We need this to search Vinted on your behalf. Auto-generate is recommended.</p>
                                    <div className="flex flex-col gap-3 md:flex-row">
                                        <input
                                            type="text"
                                            value={cookieTouched ? cookieInput : (cookieInput || cookiePreview)}
                                            onChange={(e) => {
                                                setCookieInput(e.target.value);
                                                setCookieTouched(true);
                                            }}
                                            placeholder={cookiePreview ? 'Token is secured hidden.' : 'Paste manual token...'}
                                            className="flex-1 px-4 py-3.5 text-white border rounded-xl border-neutral-700/60 bg-neutral-950/50 focus:border-teal-500 focus:ring-1 focus:ring-teal-500/50 outline-none transition-all"
                                        />
                                        <button
                                            onClick={handleGenerateCookie}
                                            disabled={isGenerating}
                                            type="button"
                                            className="flex items-center justify-center gap-2 px-6 py-3.5 font-bold text-teal-950 transition-all bg-teal-500 rounded-xl hover:bg-teal-400 shadow-lg shadow-teal-500/20 disabled:opacity-50"
                                        >
                                            {isGenerating ? 'Connecting...' : 'Auto-Connect'}
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div className="p-5 border rounded-2xl border-neutral-800/60 bg-neutral-950/30">
                                <label className="flex items-center gap-2 mb-2 text-sm font-bold text-[#5865F2]">
                                    <MessageSquare className="w-4 h-4" /> Personal Discord Alerts
                                </label>
                                <p className="mb-4 text-xs text-neutral-500">
                                    Want notifications in your own Discord server? Paste your webhook URL below.
                                </p>
                                <input
                                    type="url"
                                    value={discordWebhook}
                                    onChange={(e) => setDiscordWebhook(e.target.value)}
                                    placeholder="https://discord.com/api/webhooks/..."
                                    className="w-full px-4 py-3.5 text-white border rounded-xl border-neutral-700/60 bg-neutral-950/50 focus:border-[#5865F2] outline-none transition-all"
                                />
                            </div>

                            {/* Hidden Developer Settings */}
                            <div className="border-t border-neutral-800/60 pt-6">
                                <button 
                                    type="button" 
                                    onClick={() => setShowAdvancedSettings(!showAdvancedSettings)}
                                    className="flex items-center gap-2 text-sm font-medium text-neutral-400 hover:text-white transition-colors"
                                >
                                    {showAdvancedSettings ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                                    Advanced Developer Settings
                                </button>
                                
                                {showAdvancedSettings && (
                                    <div className="pt-5 mt-5 border-t border-neutral-800/40 animate-in fade-in duration-200">
                                        <label className="block mb-3 text-sm font-medium text-neutral-400">Traffic Routing</label>
                                        <div className="flex flex-col gap-3 sm:flex-row sm:gap-4">
                                            <label className={`flex flex-1 items-center gap-3 p-4 transition-all border rounded-xl cursor-pointer ${useProxy ? 'border-teal-500/50 bg-teal-500/5' : 'border-neutral-800 bg-neutral-950/50'}`}>
                                                <input type="radio" checked={useProxy} onChange={() => saveUseProxy(true)} className="hidden" disabled={isSavingProxy} />
                                                <span className={`text-sm font-semibold ${useProxy ? 'text-teal-400' : 'text-neutral-400'}`}>Residential Proxies</span>
                                            </label>
                                            <label className={`flex flex-1 items-center gap-3 p-4 transition-all border rounded-xl cursor-pointer ${!useProxy ? 'border-teal-500/50 bg-teal-500/5' : 'border-neutral-800 bg-neutral-950/50'}`}>
                                                <input type="radio" checked={!useProxy} onChange={() => saveUseProxy(false)} className="hidden" disabled={isSavingProxy} />
                                                <span className={`text-sm font-semibold ${!useProxy ? 'text-teal-400' : 'text-neutral-400'}`}>Local Network</span>
                                            </label>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="flex justify-end pt-4">
                                <button type="submit" className="flex items-center justify-center gap-2 px-8 py-3.5 font-bold text-black transition-all bg-white rounded-xl hover:bg-neutral-200 shadow-xl shadow-white/10">
                                    <Key className="w-4 h-4" /> Save All Settings
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* --- ADD TRACKER TAB --- */}
                {activeTab === 'add' && (
                    <div className="p-8 border shadow-lg rounded-3xl border-neutral-800/60 bg-neutral-900/40 animate-in fade-in slide-in-from-bottom-2 duration-300">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-indigo-500/10 rounded-xl">
                                <Search className="w-6 h-6 text-indigo-400" />
                            </div>
                            <h2 className="text-xl font-bold text-white">What are you looking for?</h2>
                        </div>

                        <form onSubmit={handleAddKeyword} className="flex flex-col gap-6">
                            
                            <div className="flex flex-col gap-5 md:flex-row md:items-start">
                                <div className="flex-1">
                                    <input 
                                        type="text" 
                                        value={searchText} 
                                        onChange={(e) => setSearchText(e.target.value)} 
                                        placeholder="e.g. Nike Dunk Low, Carhartt Detroit..." 
                                        className="w-full px-5 py-4 text-lg text-white placeholder-neutral-600 border rounded-2xl border-neutral-700/60 bg-neutral-950/50 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 outline-none transition-all shadow-inner" 
                                        required 
                                    />
                                </div>
                                <div className="flex gap-3">
                                    <div className="w-28">
                                        <div className="relative">
                                            <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-neutral-500">€</span>
                                            <input type="number" min="0" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} placeholder="Min" className="w-full py-4 pl-8 pr-4 text-white border rounded-2xl border-neutral-700/60 bg-neutral-950/50 focus:border-indigo-500 outline-none transition-all" />
                                        </div>
                                    </div>
                                    <div className="w-28">
                                        <div className="relative">
                                            <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-neutral-500">€</span>
                                            <input type="number" min="0" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} placeholder="Max" className="w-full py-4 pl-8 pr-4 text-white border rounded-2xl border-neutral-700/60 bg-neutral-950/50 focus:border-indigo-500 outline-none transition-all" />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Progressive Disclosure: Strict Filters */}
                            <div>
                                <button 
                                    type="button"
                                    onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                                    className="flex items-center gap-2 px-1 py-2 text-sm font-semibold text-teal-500 transition-colors hover:text-teal-400"
                                >
                                    <SlidersHorizontal className="w-4 h-4" /> 
                                    {showAdvancedFilters ? 'Hide Strict Filters' : 'Add Strict Filters (Brand, Size)'}
                                </button>

                                {showAdvancedFilters && (
                                    <div className="p-6 mt-4 border shadow-inner rounded-2xl border-teal-500/20 bg-teal-500/5 animate-in fade-in duration-200">
                                        <p className="mb-5 text-sm text-neutral-400">If you set these, we will instantly reject any item that doesn't match perfectly.</p>
                                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                                            <div>
                                                <label className="block mb-2 text-xs font-bold tracking-wide uppercase text-neutral-500">Must contain word</label>
                                                <input type="text" value={searchTitle} onChange={(e) => setSearchTitle(e.target.value)} placeholder="e.g. Panda" className="w-full px-4 py-3 text-sm text-white border rounded-xl border-neutral-700/50 bg-neutral-950/50 focus:border-teal-500 outline-none" />
                                            </div>
                                            <div>
                                                <label className="block mb-2 text-xs font-bold tracking-wide uppercase text-neutral-500">Exact Brand</label>
                                                <input type="text" value={targetBrand} onChange={(e) => setTargetBrand(e.target.value)} placeholder="e.g. Nike" className="w-full px-4 py-3 text-sm text-white border rounded-xl border-neutral-700/50 bg-neutral-950/50 focus:border-teal-500 outline-none" />
                                            </div>
                                            <div>
                                                <label className="block mb-2 text-xs font-bold tracking-wide uppercase text-neutral-500">Exact Size</label>
                                                <input type="text" value={targetSize} onChange={(e) => setTargetSize(e.target.value)} placeholder="e.g. 42.5" className="w-full px-4 py-3 text-sm text-white border rounded-xl border-neutral-700/50 bg-neutral-950/50 focus:border-teal-500 outline-none" />
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="flex flex-col gap-4 pt-6 mt-2 border-t md:flex-row md:items-center border-neutral-800/60">
                                <div className="flex-1">
                                    <input type="text" value={trackerName} onChange={(e) => setTrackerName(e.target.value)} placeholder="Name this tracker (Optional)" className="w-full px-4 py-3 text-sm text-white bg-transparent border-b border-dashed border-neutral-700 focus:border-teal-500 outline-none transition-colors" />
                                </div>
                                <button type="submit" className="flex items-center justify-center gap-2 px-8 py-4 font-bold text-teal-950 transition-all bg-teal-500 rounded-xl hover:bg-teal-400 shadow-lg shadow-teal-500/20 w-full md:w-auto">
                                    <Plus className="w-5 h-5" /> Start Tracking
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* --- WATCHLIST TAB --- */}
                {activeTab === 'watchlist' && (
                    <div className="p-8 border shadow-lg rounded-3xl border-neutral-800/60 bg-neutral-900/40 animate-in fade-in slide-in-from-bottom-2 duration-300">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-neutral-800 rounded-xl">
                                <List className="w-6 h-6 text-white" />
                            </div>
                            <h2 className="text-xl font-bold text-white">Active Monitors</h2>
                        </div>
                        
                        {watchlist.length > 0 ? (
                            <ul className="divide-y divide-neutral-800/60">
                                {watchlist.map((watchItem) => (
                                    <li key={watchItem.id} className="flex flex-col gap-4 py-5 group sm:flex-row sm:items-center sm:justify-between">
                                        <div className="flex items-start gap-4">
                                            <div className="flex items-center justify-center w-12 h-12 mt-1 border shadow-sm rounded-2xl bg-neutral-900 border-neutral-800">
                                                <Tag className="w-5 h-5 text-teal-500" />
                                            </div>
                                            <div>
                                                <p className="text-lg font-bold text-white">{watchItem.name}</p>
                                                <p className="flex flex-wrap items-center gap-2 mt-1.5 text-sm">
                                                    <span className="font-medium text-neutral-400">
                                                        {watchItem.min_price || watchItem.max_price ? `${watchItem.min_price || 0}€ - ${watchItem.max_price || '∞'}€` : 'Any Price'}
                                                    </span>
                                                    
                                                    {(watchItem.search_title || watchItem.target_brand || watchItem.target_size) && (
                                                        <span className="w-1 h-1 bg-neutral-700 rounded-full"></span>
                                                    )}

                                                    {watchItem.search_title && <span className="px-2 py-0.5 rounded-lg bg-teal-500/10 text-teal-400 border border-teal-500/20">Word: {watchItem.search_title}</span>}
                                                    {watchItem.target_brand && <span className="px-2 py-0.5 rounded-lg bg-teal-500/10 text-teal-400 border border-teal-500/20">Brand: {watchItem.target_brand}</span>}
                                                    {watchItem.target_size && <span className="px-2 py-0.5 rounded-lg bg-teal-500/10 text-teal-400 border border-teal-500/20">Size: {watchItem.target_size}</span>}
                                                </p>
                                            </div>
                                        </div>
                                        <button onClick={() => deleteKeyword(watchItem.id)} className="p-3 transition-all rounded-xl text-neutral-500 hover:text-red-400 hover:bg-red-500/10">
                                            <Trash2 className="w-5 h-5" />
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <div className="flex flex-col items-center justify-center py-16 border-2 border-dashed rounded-3xl border-neutral-800/60 bg-neutral-950/30">
                                <div className="p-4 mb-4 rounded-full bg-neutral-900">
                                    <Search className="w-8 h-8 text-neutral-600" />
                                </div>
                                <span className="text-lg font-medium text-neutral-400">You aren't tracking anything yet.</span>
                                <button onClick={() => setActiveTab('add')} className="mt-4 text-teal-500 font-semibold hover:text-teal-400 transition-colors">
                                    Create your first tracker &rarr;
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}