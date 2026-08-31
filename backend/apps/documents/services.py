import os
import hashlib
import io
import base64
from datetime import datetime
from django.utils import timezone
from django.core.files.base import ContentFile
from django.conf import settings
from reportlab.lib.pagesizes import letter, A4
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable, KeepTogether, Image as RLImage
from apps.audit.services import AuditService
from apps.audit.models import AuditAction

class DocumentService:
    @staticmethod
    def generate_final_pdf(term) -> str:
        """
        Compiles the immutable final PDF for the term with all signatures and SHA-256 hash stamp.
        Stores the PDF in term.document_file and returns the hex digest hash.
        """
        buffer = io.BytesIO()
        doc = SimpleDocTemplate(
            buffer,
            pagesize=A4,
            rightMargin=40,
            leftMargin=40,
            topMargin=40,
            bottomMargin=40
        )

        styles = getSampleStyleSheet()

        # Custom Styles
        header_title_style = ParagraphStyle(
            'HeaderTitle',
            parent=styles['Normal'],
            fontName='Helvetica-Bold',
            fontSize=16,
            leading=20,
            textColor=colors.HexColor('#a95329'),
            alignment=1 # Center
        )

        header_subtitle_style = ParagraphStyle(
            'HeaderSubtitle',
            parent=styles['Normal'],
            fontName='Helvetica',
            fontSize=10,
            leading=14,
            textColor=colors.HexColor('#6e584d'),
            alignment=1
        )

        body_style = ParagraphStyle(
            'TermBody',
            parent=styles['Normal'],
            fontName='Helvetica',
            fontSize=10.5,
            leading=16,
            textColor=colors.HexColor('#2b180f'),
            alignment=4 # Justify
        )

        section_title_style = ParagraphStyle(
            'SectionTitle',
            parent=styles['Normal'],
            fontName='Helvetica-Bold',
            fontSize=11,
            leading=15,
            textColor=colors.HexColor('#a95329'),
            spaceBefore=12,
            spaceAfter=6
        )

        signature_label_style = ParagraphStyle(
            'SigLabel',
            parent=styles['Normal'],
            fontName='Helvetica-Bold',
            fontSize=9,
            leading=12,
            textColor=colors.HexColor('#a95329')
        )

        signature_detail_style = ParagraphStyle(
            'SigDetail',
            parent=styles['Normal'],
            fontName='Helvetica',
            fontSize=8,
            leading=11,
            textColor=colors.HexColor('#444651')
        )

        story = []

        # Header Box
        header_data = [
            [
                Paragraph("<b>DRESS TO</b> | Sistema de Gestão de Termos e Assinaturas", header_title_style),
            ],
            [
                Paragraph(f"Documento Nº: <b>{term.number}</b> | Modelo: {term.template.name} (v{term.template_version})", header_subtitle_style)
            ]
        ]
        header_table = Table(header_data, colWidths=[515])
        header_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#faece5')),
            ('PADDING', (0, 0), (-1, -1), 8),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 10),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('BOX', (0, 0), (-1, -1), 1, colors.HexColor('#ded1c7')),
            ('ROUNDEDCORNERS', [4, 4, 4, 4]),
        ]))
        story.append(header_table)
        story.append(Spacer(1, 16))

        # Rendered Document Content
        content_text = term.rendered_content_snapshot or term.template.content
        paragraphs = content_text.split('\n')
        for p_text in paragraphs:
            clean_p = p_text.strip()
            if not clean_p:
                story.append(Spacer(1, 6))
                continue
            if clean_p.startswith(('1.', '2.', '3.', '4.', '5.', '6.', '7.')) or clean_p.isupper() and len(clean_p) < 60:
                story.append(Paragraph(clean_p, section_title_style))
            else:
                story.append(Paragraph(clean_p, body_style))
                story.append(Spacer(1, 4))

        story.append(Spacer(1, 16))
        story.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor('#ded1c7'), spaceBefore=8, spaceAfter=12))

        # Signatures Section
        story.append(Paragraph("REGISTRO DE ASSINATURAS DIGITAIS", section_title_style))
        story.append(Spacer(1, 4))

        signatures = term.signatures.all().order_by('id')
        sig_cells = []

        for sig in signatures:
            signed_time_str = sig.signed_at.strftime('%d/%m/%Y às %H:%M:%S') if sig.signed_at else "Pendente"
            status_color = "#286438" if sig.status == "SIGNED" else "#ba1a1a"
            status_text = "ASSINADO DIGITALMENTE" if sig.status == "SIGNED" else "PENDENTE"

            cell_flowables = []

            # Check if handwritten signature image exists
            if sig.status == "SIGNED" and sig.signature_image:
                try:
                    # Strip data URL prefix if present
                    img_data = sig.signature_image
                    if ',' in img_data:
                        img_data = img_data.split(',', 1)[1]
                    img_bytes = base64.b64decode(img_data)
                    rl_img = RLImage(io.BytesIO(img_bytes), width=120, height=35)
                    cell_flowables.append(rl_img)
                    cell_flowables.append(Spacer(1, 2))
                except Exception as img_err:
                    pass

            sig_html = f"""
            <b>{sig.get_signer_role_display().upper()}</b><br/>
            <b>Nome:</b> {sig.signer_name}<br/>
            <b>E-mail:</b> {sig.signer_email}<br/>
            <b>CPF:</b> {sig.signer_cpf or 'Não informado'}<br/>
            <b>Data/Hora:</b> {signed_time_str}<br/>
            <b>Status:</b> <font color="{status_color}"><b>{status_text}</b></font>
            """
            cell_flowables.append(Paragraph(sig_html, signature_detail_style))
            sig_cells.append(cell_flowables)

        # Arrange signatures in 2 or 3 columns
        if len(sig_cells) == 3:
            sig_table_data = [[sig_cells[0], sig_cells[1], sig_cells[2]]]
            sig_table = Table(sig_table_data, colWidths=[170, 170, 170])
        elif len(sig_cells) == 2:
            sig_table_data = [[sig_cells[0], sig_cells[1]]]
            sig_table = Table(sig_table_data, colWidths=[255, 255])
        else:
            sig_table_data = [[c] for c in sig_cells]
            sig_table = Table(sig_table_data, colWidths=[515])

        sig_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#faf7f4')),
            ('BOX', (0, 0), (-1, -1), 1, colors.HexColor('#ded1c7')),
            ('INNERGRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#ded1c7')),
            ('PADDING', (0, 0), (-1, -1), 8),
            ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ]))

        story.append(KeepTogether(sig_table))
        story.append(Spacer(1, 14))

        # Generate QR code for Public Verification
        import qrcode
        frontend_base = getattr(settings, 'FRONTEND_URL', 'http://localhost:3000').rstrip('/')
        verify_url = f"{frontend_base}/verify/{term.id}"

        qr = qrcode.QRCode(
            version=1,
            error_correction=qrcode.constants.ERROR_CORRECT_M,
            box_size=3,
            border=1,
        )
        qr.add_data(verify_url)
        qr.make(fit=True)
        qr_img = qr.make_image(fill_color="#a95329", back_color="white")
        qr_buffer = io.BytesIO()
        qr_img.save(qr_buffer, format='PNG')
        qr_buffer.seek(0)
        rl_qr = RLImage(qr_buffer, width=52, height=52)

        # Verification Footer Table (QR Code on Left, Verification Info on Right)
        pre_hash = hashlib.sha256(f"{term.number}-{term.employee_name}-{timezone.now().isoformat()}".encode('utf-8')).hexdigest()
        footer_text = f"""
        <b>VERIFICAÇÃO DE AUTENTICIDADE DIGITAL (SGTA - DRESS TO)</b><br/>
        Documento assinado digitalmente em conformidade com as políticas corporativas de TI.<br/>
        Escaneie o QR Code ou acesse: <font color="#a95329"><u>{verify_url}</u></font><br/>
        Hash Criptográfico de Segurança (SHA-256): <b>{pre_hash}</b>
        """
        footer_style = ParagraphStyle(
            'FooterVerifyStyle',
            parent=styles['Normal'],
            fontName='Helvetica',
            fontSize=7.5,
            leading=10.5,
            textColor=colors.HexColor('#5c4033')
        )
        footer_para = Paragraph(footer_text, footer_style)

        footer_table_data = [[rl_qr, footer_para]]
        footer_table = Table(footer_table_data, colWidths=[60, 455])
        footer_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#fcf5f1')),
            ('BOX', (0, 0), (-1, -1), 0.75, colors.HexColor('#ded1c7')),
            ('PADDING', (0, 0), (-1, -1), 6),
            ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
            ('ROUNDEDCORNERS', [3, 3, 3, 3]),
        ]))

        story.append(KeepTogether(footer_table))

        # Build PDF
        doc.build(story)
        pdf_data = buffer.getvalue()
        buffer.close()

        # Compute exact final SHA-256 hash of the generated PDF bytes
        final_hash = hashlib.sha256(pdf_data).hexdigest()

        # Save to FileField
        clean_emp = "_".join(term.employee_name.upper().split())
        filename = f"{term.number}_{clean_emp}.pdf"
        term.document_file.save(filename, ContentFile(pdf_data), save=False)
        term.document_hash = final_hash
        term.save(update_fields=['document_file', 'document_hash'])

        AuditService.record_event(
            term=term,
            action=AuditAction.PDF_GENERATED,
            description=f"PDF final gerado e validado com hash SHA-256 ({final_hash[:16]}...)",
            metadata={"filename": filename, "hash": final_hash, "size_bytes": len(pdf_data)}
        )

        AuditService.record_event(
            term=term,
            action=AuditAction.DOCUMENT_SAVED,
            description=f"Documento imutável armazenado no sistema de arquivos SGTA",
            metadata={"file_path": term.document_file.name}
        )

        return final_hash
