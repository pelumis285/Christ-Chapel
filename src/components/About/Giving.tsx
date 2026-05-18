import React, { useState } from 'react';
import { Heart, CreditCard, Smile } from 'lucide-react';

export const Giving: React.FC = () => {
  const [selectedType, setSelectedType] = useState('tithe');
  const [amount, setAmount] = useState('');
  const [paymentDone, setPaymentDone] = useState(false);

  const handleGive = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount) return;
    setPaymentDone(true);
    setTimeout(() => {
      setPaymentDone(false);
      setAmount('');
    }, 4000);
  };

  return (
    <div className="max-w-md mx-auto my-12 p-6 sm:p-8 bg-white border border-slate-100 shadow-xl rounded-2xl">
      <div className="text-center mb-6">
        <div className="mx-auto h-12 w-12 bg-amber-50 text-amber-600 flex items-center justify-center rounded-2xl mb-3">
          <Heart className="w-6 h-6 fill-amber-500/10" />
        </div>
        <h2 className="text-xl font-bold text-slate-800">Support the Ministry</h2>
        <p className="text-xs text-slate-400 mt-1">Honoring God with our resources</p>
      </div>

      <form onSubmit={handleGive} className="space-y-4">
        <div className="flex bg-slate-100 rounded-xl p-1 gap-1">
          {['tithe', 'offering', 'project'].map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setSelectedType(type)}
              className={`flex-1 py-2 text-xs font-bold rounded-lg uppercase tracking-wide transition-all ${
                selectedType === type ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {type}
            </button>
          ))}
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Enter Amount ($)</label>
          <div className="flex items-center border rounded-xl px-3 bg-slate-50 focus-within:ring-2 focus-within:ring-amber-500">
            <span className="text-slate-400 font-bold">$</span>
            <input
              type="number"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full p-3 bg-transparent text-lg font-bold text-slate-800 focus:outline-none"
              required
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold py-3.5 rounded-xl transition-all shadow-md shadow-amber-100 flex items-center justify-center gap-2"
        >
          <CreditCard className="w-5 h-5" /> Proceed to Give
        </button>

        {paymentDone && (
          <div className="bg-green-50 border border-green-200 p-4 rounded-xl text-center animate-bounce mt-4">
            <Smile className="w-6 h-6 text-green-600 mx-auto mb-1" />
            <p className="text-sm font-bold text-green-800">God Bless You abundantly for supporting!</p>
            <span className="text-xs text-green-600">Simulated contribution received securely</span>
          </div>
        )}

        <div className="mt-6 border-t pt-4 text-center">
          <p className="text-[10px] text-slate-400 font-medium leading-relaxed">
            "Every man according as he purposeth in his heart, so let him give; not grudgingly, or of necessity: for God loveth a cheerful giver." <br />
            <strong>— 2 Corinthians 9:7</strong>
          </p>
        </div>
      </form>
    </div>
  );
};
export default Giving;
