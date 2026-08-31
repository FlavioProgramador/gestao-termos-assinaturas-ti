from django.core.management.base import BaseCommand
from apps.integrations.sharepoint.models import SharePointSync, SharePointSyncStatus
from apps.integrations.sharepoint.services import SharePointService


class Command(BaseCommand):
    help = 'Reprocessa termos com falha ou pendencia de envio ao SharePoint'

    def add_arguments(self, parser):
        parser.add_argument(
            '--force-all',
            action='store_true',
            help='Forca o reprocessamento de todos os termos, mesmo os ja sincronizados.',
        )

    def handle(self, *args, **options):
        force_all = options.get('force_all', False)

        if force_all:
            syncs = SharePointSync.objects.all()
            self.stdout.write(f'Forcando reprocessamento de todos os {syncs.count()} termos...')
        else:
            syncs = SharePointSync.objects.filter(
                status__in=[SharePointSyncStatus.FAILED, SharePointSyncStatus.PENDING]
            )
            self.stdout.write(f'Localizados {syncs.count()} termos pendentes ou com falha de sincronizacao...')

        if not syncs.exists():
            self.stdout.write(self.style.SUCCESS('[OK] Nenhum termo necessita de reprocessamento no momento.'))
            return

        success_count = 0
        fail_count = 0

        for sync_item in syncs:
            term = sync_item.term
            self.stdout.write(f'-> Reprocessando Termo No {term.number} (ID: {term.id} - {term.employee_name})...')
            try:
                updated = SharePointService.retry_sync(term.id)
                if updated.status == SharePointSyncStatus.SUCCESS:
                    self.stdout.write(self.style.SUCCESS(f'   [SUCESSO] Sincronizado: {updated.file_url}'))
                    success_count += 1
                else:
                    self.stdout.write(self.style.ERROR(f'   [FALHA] {updated.error_message}'))
                    fail_count += 1
            except Exception as e:
                self.stdout.write(self.style.ERROR(f'   [ERRO INESPERADO] {str(e)}'))
                fail_count += 1

        self.stdout.write(self.style.SUCCESS(
            f'\nProcessamento concluido: {success_count} sucesso(s), {fail_count} falha(s).'
        ))
