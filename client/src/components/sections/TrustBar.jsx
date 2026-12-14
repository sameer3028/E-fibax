import React from 'react';
import { ShieldCheck, Truck, Award, Sparkles, CreditCard } from 'lucide-react';

export function TrustBar() {
  const assurances = [
    { icon: Sparkles, title: 'Ayurvedic Care', sub: 'Herbal Blends' },
    { icon: Truck, title: 'Free Delhivery', sub: 'Orders Above ₹499' },
    { icon: Award, title: 'Traditional', sub: 'Quality Checked' },
    { icon: ShieldCheck, title: 'Quality Tested', sub: 'Selected Herbs' },
    { icon: CreditCard, title: 'Cash on Delivery', sub: 'UPI & COD Available' },
  ];

  return (
    <div className="bg-[#124225] text-white py-3.5 border-y border-[#0c311b] shadow-inner">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap justify-center lg:grid lg:grid-cols-5 gap-3 sm:gap-4">
          {assurances.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="w-[calc(50%-0.375rem)] sm:w-[calc(50%-0.5rem)] md:w-[calc((100%-2rem)/3)] lg:w-auto flex items-center gap-2.5 py-1 px-2 rounded-xl bg-white/5 border border-white/10"
              >
                <div className="w-8 h-8 rounded-lg bg-amber-400/20 text-amber-300 flex items-center justify-center flex-shrink-0">
                  <Icon className="h-4 w-4 text-amber-300" />
                </div>
                <div className="min-w-0">
                  <div className="font-heading font-bold text-xs text-white truncate">{item.title}</div>
                  <div className="text-[10px] text-emerald-200/80 truncate">{item.sub}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
