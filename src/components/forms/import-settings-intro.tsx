import { component$ } from '@builder.io/qwik';

export interface ImportSettingsIntroProps {
  importerText: string;
  receiverText: string;
  isSimkl: boolean;
}

export default component$<ImportSettingsIntroProps>(
  ({ importerText, receiverText, isSimkl }) => {
    return (
      <div class="w-full text-start flex flex-col gap-2">
        <p class="text-sm text-on-surface">
          This will export all your catalogs from {importerText} and import it
          to {receiverText}. Please select the catalogs you want to export from
          your Stremio library. You can also select the filters you want to
          apply to each catalog. I recommend to keep the default configuration
          though.
        </p>
        <ul class="text-sm text-on-surface list-disc pl-4">
          <li>
            <strong class="text-info">
              Prefer "FlaggedWatched" over "HasWatchCount":
            </strong>{' '}
            will mark a Series as completed if the Series has been marked as
            completed on {importerText}.
          </li>
          <li>
            <strong class="text-info">
              Determine which episodes were marked as watched:
            </strong>{' '}
            will use {importerText} to determine which episodes have been marked
            as watched. In this case you don't need to edit the season or
            episode count. If you do edit the item manually, it will assume that
            all the episodes have been marked as watched before the edited
            count.
          </li>
          <li>
            <strong class="text-info">
              Mark all episodes before the current as watched:
            </strong>{' '}
            will skip "Determine which episodes were marked as watched" and mark
            all episodes before the current as watched.
          </li>
        </ul>
        <div class="w-full text-start flex flex-col gap-2">
          {isSimkl && (
            <p class="text-sm text-on-surface">
              <span class="text-info">
                Note: Simkl has following special internal logics:
                <ul class="list-disc pl-4 text-on-surface">
                  <li>
                    You can add status: "completed" to mark a show as completed.
                    However, if the show is still airing, it will be added to
                    your "watching" watchlist instead and all aired episodes
                    will be marked as watched.
                  </li>
                </ul>
              </span>
            </p>
          )}
        </div>
      </div>
    );
  },
);
