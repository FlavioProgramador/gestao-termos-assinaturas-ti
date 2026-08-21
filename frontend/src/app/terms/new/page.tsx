'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Template, CorporateEmployee } from '@/types';
import { api } from '@/services/api';
import { Stepper } from '@/components/terms/Stepper';
import { DocumentPaper } from '@/components/terms/DocumentPaper';

export default function NewTermWizardPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loadingTemplates, setLoadingTemplates] = useState(true);

  // Wizard Data State
  const [selectedTemplateId, setSelectedTemplateId] = useState<number | null>(null);

  // Step 2: Employee Data
  const [employeeSearchQuery, setEmployeeSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<CorporateEmployee[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [employeeData, setEmployeeData] = useState({
    external_id: '',
    name: '',
    cpf: '',
    position: '',
    department: '',
    email: '',
    manager_name: '',
    manager_email: '',
    orig_name: '',
    orig_cpf: '',
    orig_position: '',
  });

  // Step 3: Equipment Data
  const [equipmentData, setEquipmentData] = useState({
    model: '',
    serial_number: '',
    ram: '',
    storage: '',
    asset_tag: '',
  });

  // Step 4: Preview Rendered Text
  const [renderedPreview, setRenderedPreview] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    async function fetchTemplates() {
      try {
        setLoadingTemplates(true);
        const data = await api.getTemplates(true);
        setTemplates(data);
        if (data.length > 0) {
          setSelectedTemplateId(data[0].id);
        }
      } catch (err) {
        console.error('Error loading templates:', err);
      } finally {
        setLoadingTemplates(false);
      }
    }
    fetchTemplates();
  }, []);

  // Employee search handler
  const handleEmployeeSearch = async (query: string) => {
    setEmployeeSearchQuery(query);
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }
    try {
      setIsSearching(true);
      const results = await api.searchEmployees(query);
      setSearchResults(results);
    } catch (err) {
      console.error('Error searching employees:', err);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectEmployee = (emp: CorporateEmployee) => {
    setEmployeeData({
      external_id: emp.external_id,
      name: emp.name,
      cpf: emp.cpf,
      position: emp.position,
      department: emp.department,
      email: emp.email,
      manager_name: emp.manager_name,
      manager_email: emp.manager_email,
      orig_name: emp.name,
      orig_cpf: emp.cpf,
      orig_position: emp.position,
    });
    setSearchResults([]);
    setEmployeeSearchQuery('');
  };

  // Generate preview when reaching step 4
  const generatePreview = async () => {
    if (!selectedTemplateId) return;
    const tpl = templates.find((t) => t.id === selectedTemplateId);
    if (!tpl) return;

    try {
      const vars: Record<string, string> = {
        NOME: employeeData.name,
        CPF: employeeData.cpf,
        CARGO: employeeData.position,
        DEPARTAMENTO: employeeData.department,
        EMAIL: employeeData.email,
        GESTOR: employeeData.manager_name,
        MODELO: equipmentData.model,
        NUMERO_SERIE: equipmentData.serial_number,
        RAM: equipmentData.ram,
        ARMAZENAMENTO: equipmentData.storage,
        ETIQUETA: equipmentData.asset_tag,
        DATA: new Date().toLocaleDateString('pt-BR'),
      };
      const res = await api.previewTemplate(selectedTemplateId, vars);
      setRenderedPreview(res.rendered_content);
    } catch (err) {
      console.error('Error generating preview:', err);
    }
  };

  const handleNext = async () => {
    setErrorMessage(null);

    if (step === 1) {
      if (!selectedTemplateId) {
        setErrorMessage('Por favor, selecione um modelo de termo.');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (!employeeData.name.trim() || !employeeData.cpf.trim()) {
        setErrorMessage('O nome e o CPF do colaborador são obrigatórios.');
        return;
      }
      setStep(3);
    } else if (step === 3) {
      if (!equipmentData.model.trim() || !equipmentData.serial_number.trim()) {
        setErrorMessage('O modelo e o número de série do equipamento são obrigatórios.');
        return;
      }
      await generatePreview();
      setStep(4);
    }
  };

  const handleBack = () => {
    setErrorMessage(null);
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleSubmit = async (sendNow: boolean) => {
    if (!selectedTemplateId) return;
    try {
      setIsSubmitting(true);
      setErrorMessage(null);

      const created = await api.createTerm({
        template_id: selectedTemplateId,
        send_now: sendNow,
        employee: employeeData,
        equipment: equipmentData,
      });

      router.push(`/terms/${created.id}`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : String(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedTemplate = templates.find((t) => t.id === selectedTemplateId);

  return (
    <div style={{ maxWidth: '960px', margin: '0 auto' }}>
      {/* Title */}
      <div style={{ marginBottom: '8px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 700, color: 'var(--color-on-surface)' }}>
          Emitir Novo Termo
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--color-on-surface-variant)', marginTop: '4px' }}>
          Preencha as etapas para gerar o documento corporativo de responsabilidade.
        </p>
      </div>

      {/* Stepper */}
      <Stepper currentStep={step} />

      {errorMessage && (
        <div
          style={{
            padding: '12px 16px',
            backgroundColor: 'var(--color-error-container)',
            color: 'var(--color-on-error-container)',
            borderRadius: 'var(--radius-md)',
            marginBottom: '20px',
            fontSize: '13.5px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
          }}
        >
          <span className="material-symbols-outlined fill">error</span>
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Step 1: Select Template */}
      {step === 1 && (
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
            <span className="material-symbols-outlined" style={{ color: 'var(--color-primary)' }}>
              article
            </span>
            <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--color-on-surface)' }}>
              Passo 1: Selecione o Modelo de Termo
            </h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {templates.map((tpl) => {
              const isSelected = tpl.id === selectedTemplateId;
              return (
                <div
                  key={tpl.id}
                  onClick={() => setSelectedTemplateId(tpl.id)}
                  style={{
                    padding: '20px',
                    borderRadius: 'var(--radius-md)',
                    border: `2px solid ${isSelected ? 'var(--color-primary)' : 'var(--color-outline-variant)'}`,
                    backgroundColor: isSelected ? 'rgba(220, 225, 255, 0.3)' : 'var(--color-surface-container-lowest)',
                    cursor: 'pointer',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    transition: 'all var(--transition-fast)',
                  }}
                >
                  <div style={{ minWidth: 0, flex: 1, paddingRight: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--color-primary)' }}>
                        {tpl.name}
                      </h3>
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: 600,
                          backgroundColor: 'var(--color-surface-container-high)',
                          padding: '2px 8px',
                          borderRadius: 'var(--radius-full)',
                        }}
                      >
                        v{tpl.version}
                      </span>
                    </div>
                    <p style={{ fontSize: '13px', color: 'var(--color-on-surface-variant)' }}>{tpl.description}</p>
                  </div>
                  <div
                    style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      border: `2px solid ${isSelected ? 'var(--color-primary)' : 'var(--color-outline)'}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {isSelected && (
                      <div
                        style={{
                          width: '12px',
                          height: '12px',
                          borderRadius: '50%',
                          backgroundColor: 'var(--color-primary)',
                        }}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Step 2: Employee Data */}
      {step === 2 && (
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
            <span className="material-symbols-outlined" style={{ color: 'var(--color-primary)' }}>
              person_search
            </span>
            <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--color-on-surface)' }}>
              Passo 2: Dados do Colaborador
            </h2>
          </div>

          {/* Search in corporate directory */}
          <div
            style={{
              padding: '16px',
              backgroundColor: 'var(--color-surface-container-low)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--color-outline-variant)',
              marginBottom: '24px',
            }}
          >
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
                database
              </span>
              Buscar na Base Corporativa (Somente Leitura)
            </label>
            <div style={{ position: 'relative', marginTop: '6px' }}>
              <input
                type="text"
                className="form-input"
                placeholder="Digite o nome, matrícula, CPF ou e-mail do colaborador..."
                value={employeeSearchQuery}
                onChange={(e) => handleEmployeeSearch(e.target.value)}
              />
              {isSearching && (
                <span
                  style={{
                    position: 'absolute',
                    right: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    fontSize: '12px',
                    color: 'var(--color-outline)',
                  }}
                >
                  Buscando...
                </span>
              )}
            </div>

            {/* Search Dropdown Results */}
            {searchResults.length > 0 && (
              <div
                style={{
                  marginTop: '8px',
                  backgroundColor: 'var(--color-surface-container-lowest)',
                  border: '1px solid var(--color-outline-variant)',
                  borderRadius: 'var(--radius-md)',
                  maxHeight: '220px',
                  overflowY: 'auto',
                  boxShadow: 'var(--shadow-md)',
                }}
              >
                {searchResults.map((emp) => (
                  <div
                    key={emp.external_id}
                    onClick={() => handleSelectEmployee(emp)}
                    style={{
                      padding: '12px 16px',
                      borderBottom: '1px solid var(--color-outline-subtle)',
                      cursor: 'pointer',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--color-surface-container-low)')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    <div>
                      <p style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-on-surface)' }}>{emp.name}</p>
                      <p style={{ fontSize: '12px', color: 'var(--color-on-surface-variant)' }}>
                        {emp.position} • {emp.department} • Matrícula: {emp.registration_id}
                      </p>
                    </div>
                    <button className="btn btn-secondary btn-sm" type="button">
                      Selecionar
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Form Fields with Override Notification */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '16px',
            }}
          >
            <div className="form-group">
              <label className="form-label">Nome Completo *</label>
              <input
                type="text"
                className="form-input"
                value={employeeData.name}
                onChange={(e) => setEmployeeData({ ...employeeData, name: e.target.value })}
                placeholder="Ex: Sarah da Silva França"
              />
            </div>

            <div className="form-group">
              <label className="form-label">CPF *</label>
              <input
                type="text"
                className="form-input"
                value={employeeData.cpf}
                onChange={(e) => setEmployeeData({ ...employeeData, cpf: e.target.value })}
                placeholder="000.000.000-00"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Cargo *</label>
              <input
                type="text"
                className="form-input"
                value={employeeData.position}
                onChange={(e) => setEmployeeData({ ...employeeData, position: e.target.value })}
                placeholder="Ex: Analista de Operações Pleno"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Departamento</label>
              <input
                type="text"
                className="form-input"
                value={employeeData.department}
                onChange={(e) => setEmployeeData({ ...employeeData, department: e.target.value })}
                placeholder="Ex: Operações & Logística"
              />
            </div>

            <div className="form-group">
              <label className="form-label">E-mail Corporativo</label>
              <input
                type="email"
                className="form-input"
                value={employeeData.email}
                onChange={(e) => setEmployeeData({ ...employeeData, email: e.target.value })}
                placeholder="sarah.franca@empresa.com.br"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Gestor Imediato (Nome)</label>
              <input
                type="text"
                className="form-input"
                value={employeeData.manager_name}
                onChange={(e) => setEmployeeData({ ...employeeData, manager_name: e.target.value })}
                placeholder="Ex: Carlos Eduardo Lima"
              />
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Equipment Data */}
      {step === 3 && (
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
            <span className="material-symbols-outlined" style={{ color: 'var(--color-primary)' }}>
              devices
            </span>
            <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--color-on-surface)' }}>
              Passo 3: Dados do Equipamento
            </h2>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '16px',
            }}
          >
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">Modelo do Equipamento *</label>
              <input
                type="text"
                className="form-input"
                value={equipmentData.model}
                onChange={(e) => setEquipmentData({ ...equipmentData, model: e.target.value })}
                placeholder="Ex: Dell Latitude 5420 / MacBook Pro 14"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Número de Série (S/N) *</label>
              <input
                type="text"
                className="form-input"
                value={equipmentData.serial_number}
                onChange={(e) => setEquipmentData({ ...equipmentData, serial_number: e.target.value })}
                placeholder="Ex: BR-DL5420-99882"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Etiqueta de Patrimônio / Ativo</label>
              <input
                type="text"
                className="form-input"
                value={equipmentData.asset_tag}
                onChange={(e) => setEquipmentData({ ...equipmentData, asset_tag: e.target.value })}
                placeholder="Ex: PAT-004921"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Memória RAM</label>
              <input
                type="text"
                className="form-input"
                value={equipmentData.ram}
                onChange={(e) => setEquipmentData({ ...equipmentData, ram: e.target.value })}
                placeholder="Ex: 16GB DDR4"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Armazenamento</label>
              <input
                type="text"
                className="form-input"
                value={equipmentData.storage}
                onChange={(e) => setEquipmentData({ ...equipmentData, storage: e.target.value })}
                placeholder="Ex: SSD 512GB NVMe"
              />
            </div>
          </div>
        </div>
      )}

      {/* Step 4: Preview and Actions */}
      {step === 4 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div className="card" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--color-on-surface)' }}>
                  Passo 4: Visualização Prévia do Termo
                </h2>
                <p style={{ fontSize: '13px', color: 'var(--color-on-surface-variant)' }}>
                  Revise todos os dados e cláusulas antes de salvar o rascunho ou enviar para assinaturas.
                </p>
              </div>
            </div>
          </div>

          <DocumentPaper
            termNumber="TERMO_NOVO (PRÉVIA)"
            templateName={selectedTemplate?.name}
            templateVersion={selectedTemplate?.version}
            content={renderedPreview}
            signatures={[
              {
                id: 1,
                term: 0,
                signer_role: 'EMPLOYEE',
                signer_role_display: 'Colaborador(a)',
                signer_name: employeeData.name,
                signer_email: employeeData.email,
                status: 'PENDING',
                status_display: 'Pendente',
                declaration_text: '',
                created_at: '',
                updated_at: '',
              },
              {
                id: 2,
                term: 0,
                signer_role: 'MANAGER',
                signer_role_display: 'Gestor(a)',
                signer_name: employeeData.manager_name || 'Gestor Responsável',
                signer_email: employeeData.manager_email,
                status: 'PENDING',
                status_display: 'Pendente',
                declaration_text: '',
                created_at: '',
                updated_at: '',
              },
              {
                id: 3,
                term: 0,
                signer_role: 'IT',
                signer_role_display: 'Equipe de TI',
                signer_name: 'TI Corporativa',
                signer_email: 'ti@empresa.com.br',
                status: 'LOCKED',
                status_display: 'Bloqueado (Assina por último)',
                declaration_text: '',
                created_at: '',
                updated_at: '',
              },
            ]}
          />
        </div>
      )}

      {/* Navigation Buttons */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: '32px',
          paddingTop: '20px',
          borderTop: '1px solid var(--color-outline-variant)',
        }}
      >
        <div>
          {step > 1 ? (
            <button onClick={handleBack} className="btn btn-secondary">
              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                arrow_back
              </span>
              Voltar
            </button>
          ) : (
            <button onClick={() => router.push('/terms')} className="btn btn-ghost">
              Cancelar
            </button>
          )}
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          {step < 4 ? (
            <button onClick={handleNext} className="btn btn-primary">
              Próximo Passo
              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                arrow_forward
              </span>
            </button>
          ) : (
            <>
              <button
                onClick={() => handleSubmit(false)}
                disabled={isSubmitting}
                className="btn btn-secondary"
              >
                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                  save
                </span>
                Salvar como Rascunho
              </button>
              <button
                onClick={() => handleSubmit(true)}
                disabled={isSubmitting}
                className="btn btn-primary"
              >
                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                  send
                </span>
                {isSubmitting ? 'Enviando...' : 'Enviar para Assinaturas'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
