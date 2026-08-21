'use client';

import React, { useRef, useState, useEffect } from 'react';
import SignatureCanvas from 'react-signature-canvas';

interface SignaturePadProps {
  onSignatureChange?: (dataUrl: string | null) => void;
  height?: number;
}

export interface SignaturePadHandle {
  getSignatureDataUrl: () => string | null;
  clear: () => void;
  isEmpty: () => boolean;
}

export const SignaturePad = React.forwardRef<SignaturePadHandle, SignaturePadProps>(
  ({ onSignatureChange, height = 180 }, ref) => {
    const sigCanvas = useRef<SignatureCanvas>(null);
    const [hasDrawn, setHasDrawn] = useState(false);

    React.useImperativeHandle(ref, () => ({
      getSignatureDataUrl: () => {
        if (!sigCanvas.current || sigCanvas.current.isEmpty()) {
          return null;
        }
        return sigCanvas.current.getTrimmedCanvas().toDataURL('image/png');
      },
      clear: () => {
        if (sigCanvas.current) {
          sigCanvas.current.clear();
          setHasDrawn(false);
          if (onSignatureChange) onSignatureChange(null);
        }
      },
      isEmpty: () => {
        return !sigCanvas.current || sigCanvas.current.isEmpty();
      },
    }));

    const handleEndStroke = () => {
      if (sigCanvas.current && !sigCanvas.current.isEmpty()) {
        setHasDrawn(true);
        const dataUrl = sigCanvas.current.getTrimmedCanvas().toDataURL('image/png');
        if (onSignatureChange) onSignatureChange(dataUrl);
      }
    };

    const handleClear = () => {
      if (sigCanvas.current) {
        sigCanvas.current.clear();
        setHasDrawn(false);
        if (onSignatureChange) onSignatureChange(null);
      }
    };

    return (
      <div style={{ width: '100%' }}>
        <div
          style={{
            position: 'relative',
            backgroundColor: '#ffffff',
            border: '2px dashed var(--color-outline-variant)',
            borderRadius: 'var(--radius-md)',
            overflow: 'hidden',
            cursor: 'crosshair',
          }}
        >
          {/* Guideline line inside canvas */}
          <div
            style={{
              position: 'absolute',
              bottom: '40px',
              left: '24px',
              right: '24px',
              borderBottom: '1px solid #d0d0d0',
              pointerEvents: 'none',
              display: 'flex',
              justifyContent: 'space-between',
            }}
          >
            <span style={{ fontSize: '11px', color: '#999999', userSelect: 'none' }}>
              ✕ Assine na linha acima
            </span>
          </div>

          <SignatureCanvas
            ref={sigCanvas}
            penColor="#111111"
            canvasProps={{
              style: {
                width: '100%',
                height: `${height}px`,
                display: 'block',
              },
            }}
            onEnd={handleEndStroke}
          />

          {!hasDrawn && (
            <div
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                pointerEvents: 'none',
                color: '#aaaaaa',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '13.5px',
              }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>
                draw
              </span>
              Desenhe sua assinatura com o mouse ou toque aqui
            </div>
          )}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' }}>
          <span style={{ fontSize: '11px', color: 'var(--color-outline)' }}>
            Dica: você pode assinar usando o mouse, trackpad ou tela de toque no celular.
          </span>

          <button
            type="button"
            onClick={handleClear}
            className="btn btn-ghost btn-sm"
            style={{ fontSize: '12px' }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
              restart_alt
            </span>
            Limpar Assinatura
          </button>
        </div>
      </div>
    );
  }
);

SignaturePad.displayName = 'SignaturePad';
