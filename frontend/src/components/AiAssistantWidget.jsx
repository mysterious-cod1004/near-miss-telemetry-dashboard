import React, { useState } from 'react';
import { askAiQuestion } from '../services/api';
import { FaSearch, FaRobot } from 'react-icons/fa';

const AiAssistantWidget = () => {
    const [query, setQuery] = useState('');
    const [response, setResponse] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!query.trim()) return;

        setLoading(true);
        setResponse('');
        try {
            const res = await askAiQuestion(query);
            setResponse(res.answer);
        } catch (error) {
            setResponse('Failed to answer your question. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-gradient-to-br from-indigo-900 to-slate-800 p-6 rounded-xl shadow-lg border border-indigo-500/30">
            <div className="flex items-center gap-3 mb-4">
                <FaRobot className="text-2xl text-indigo-400" />
                <h3 className="text-xl font-bold text-white">Data Copilot</h3>
            </div>
            <p className="text-slate-300 text-sm mb-4">
                Ask natural language questions about your telemetry dataset. Try <em>"Which device brand has most records?"</em> or <em>"Total number of documents?"</em>
            </p>
            <form onSubmit={handleSubmit} className="relative">
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Ask a question..."
                    className="w-full bg-slate-900/50 border border-slate-600 text-white rounded-lg pl-4 pr-12 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                />
                <button
                    type="submit"
                    disabled={loading}
                    className="absolute right-2 top-2 p-2 bg-indigo-600 hover:bg-indigo-500 rounded-md text-white transition-colors disabled:opacity-50"
                >
                    {loading ? (
                        <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                    ) : (
                        <FaSearch />
                    )}
                </button>
            </form>
            {response && (
                <div className="mt-4 p-4 bg-slate-900/40 rounded-lg border border-slate-700/50">
                    <p className="text-indigo-200 font-medium">Answer:</p>
                    <p className="text-white mt-1">{response}</p>
                </div>
            )}
        </div>
    );
};

export default AiAssistantWidget;
