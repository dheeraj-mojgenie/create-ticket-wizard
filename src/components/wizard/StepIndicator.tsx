import { Check } from 'lucide-react';

type Step = { label: string; description: string };

type Props = {
  steps: Step[];
  current: number;
};

export default function StepIndicator({ steps, current }: Props) {
  return (
    <div className="flex items-start gap-0">
      {steps.map((step, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <div key={i} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold border-2 transition-all duration-300 ${
                  done
                    ? 'bg-emerald-500 border-emerald-500 text-white'
                    : active
                    ? 'bg-white border-blue-600 text-blue-600'
                    : 'bg-white border-gray-200 text-gray-400'
                }`}
              >
                {done ? <Check size={16} strokeWidth={2.5} /> : <span>{i + 1}</span>}
              </div>
              <div className="mt-2 text-center">
                <p
                  className={`text-xs font-semibold leading-tight ${
                    active ? 'text-blue-600' : done ? 'text-emerald-600' : 'text-gray-400'
                  }`}
                >
                  {step.label}
                </p>
                <p className="text-xs text-gray-400 hidden sm:block">{step.description}</p>
              </div>
            </div>
            {i < steps.length - 1 && (
              <div
                className={`flex-1 h-0.5 mx-2 mb-5 transition-all duration-300 ${
                  done ? 'bg-emerald-400' : 'bg-gray-200'
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
