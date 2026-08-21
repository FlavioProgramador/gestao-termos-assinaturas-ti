'use client';

import React from 'react';

interface StepperProps {
  currentStep: number;
  onStepClick?: (step: number) => void;
}

export const Stepper: React.FC<StepperProps> = ({ currentStep, onStepClick }) => {
  const steps = [
    { num: 1, label: 'Template' },
    { num: 2, label: 'Colaborador' },
    { num: 3, label: 'Equipamento' },
    { num: 4, label: 'Preview' },
  ];

  const progressPercent = ((currentStep - 1) / (steps.length - 1)) * 100;

  return (
    <div style={{ width: '100%', position: 'relative', margin: '24px 0 32px' }}>
      {/* Background Line */}
      <div
        style={{
          position: 'absolute',
          top: '20px',
          left: '20px',
          right: '20px',
          height: '2px',
          backgroundColor: 'var(--color-outline-variant)',
          zIndex: 0,
        }}
      />
      {/* Active Line Progress */}
      <div
        style={{
          position: 'absolute',
          top: '20px',
          left: '20px',
          width: `calc(${progressPercent}% * 0.9)`,
          height: '2px',
          backgroundColor: 'var(--color-primary)',
          zIndex: 0,
          transition: 'width 0.4s ease',
        }}
      />

      {/* Steps Markers */}
      <div style={{ position: 'relative', zIndex: 1, display: 'flex', justifyContent: 'space-between' }}>
        {steps.map((step) => {
          const isCompleted = step.num < currentStep;
          const isCurrent = step.num === currentStep;

          return (
            <div
              key={step.num}
              onClick={() => onStepClick && onStepClick(step.num)}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '8px',
                cursor: onStepClick ? 'pointer' : 'default',
              }}
            >
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  fontSize: '15px',
                  backgroundColor: isCompleted
                    ? 'var(--color-primary)'
                    : isCurrent
                    ? 'var(--color-surface-container-lowest)'
                    : 'var(--color-surface-container-lowest)',
                  color: isCompleted
                    ? 'var(--color-on-primary)'
                    : isCurrent
                    ? 'var(--color-primary)'
                    : 'var(--color-outline)',
                  border: isCurrent
                    ? '2px solid var(--color-primary)'
                    : isCompleted
                    ? '2px solid var(--color-primary)'
                    : '2px solid var(--color-outline-variant)',
                  boxShadow: isCurrent ? '0 0 0 4px rgba(0, 35, 111, 0.12)' : 'var(--shadow-sm)',
                  transition: 'all 0.3s ease',
                }}
              >
                {isCompleted ? (
                  <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>
                    check
                  </span>
                ) : (
                  step.num
                )}
              </div>
              <span
                style={{
                  fontSize: '12px',
                  fontWeight: isCurrent ? 700 : 600,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  color: isCurrent
                    ? 'var(--color-primary)'
                    : isCompleted
                    ? 'var(--color-primary)'
                    : 'var(--color-on-surface-variant)',
                }}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
