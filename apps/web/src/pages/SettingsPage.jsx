import { ArrowLeftIcon } from "@phosphor-icons/react";
import { Link } from "react-router";

import {
  useHourlyPrice,
  useSetSetting,
  useSettings,
} from "@/providers/SettingsProvider.jsx";
import { useHourlyPriceDraft } from "@/hooks/useHourlyPriceDraft.js";
import { useIgnoreMilliseconds } from "@/hooks/useIgnoreMilliseconds.js";
import { useHideTags } from "@/hooks/useHideTags.js";
import { useHidePrice } from "@/hooks/useHidePrice.js";
import { useShowLapNumbers } from "@/hooks/useShowLapNumbers.js";
import { Input } from "@/components/ui/input.jsx";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card.jsx";
import { Button } from "@/components/ui/button.jsx";
import { PageContainer } from "@/components/PageContainer.jsx";
import { SyncCard } from "@/components/sync/SyncCard.jsx";
import { BackupCard } from "@/components/BackupCard.jsx";
import { AppearanceCard } from "@/components/AppearanceCard.jsx";
import { SettingRow, SettingSwitch } from "@/components/SettingRow.jsx";
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/ui/segmented-control.jsx";
import { LapNameTemplateField } from "@/components/laps/LapNameTemplateField.jsx";

export default function SettingsPage() {
  const hourlyPrice = useHourlyPrice();
  const ignoreMilliseconds = useIgnoreMilliseconds();
  const hideTags = useHideTags();
  const hidePrice = useHidePrice();
  const showLapNumbers = useShowLapNumbers();
  const { lapNameTemplate, lapNumbersStartAtZero } = useSettings();

  const setSetting = useSetSetting();
  const priceField = useHourlyPriceDraft({
    storedPrice: hourlyPrice,
    onSave: (value) => setSetting("hourlyPrice", value),
  });

  return (
    <PageContainer className="max-w-300 mx-auto">
      <header className="flex items-center gap-2 py-4">
        <Button variant="ghost" size="icon-sm" asChild>
          <Link to="/" aria-label="Voltar">
            <ArrowLeftIcon />
          </Link>
        </Button>
        <h1 className="text-lg font-bold tracking-tight">Configurações</h1>
      </header>

      <div className="flex flex-col gap-6 flex-1 pb-6">
        <SyncCard />

        <AppearanceCard />

        <Card>
          <CardHeader>
            <CardTitle>Preferências</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-8">
            <SettingSwitch
              id="hide-price"
              label="Esconder valor"
              description="Mostra só o tempo, sem o valor calculado. O valor por hora continua salvo."
              checked={hidePrice}
              onCheckedChange={(checked) => setSetting("hidePrice", checked)}
            />

            <SettingRow
              id="hourly-price"
              label="Valor por hora"
              description="Usado para calcular o valor de cada projeto com base no tempo."
            >
              <Input
                id="hourly-price"
                type="number"
                min="0"
                max="9999"
                step="0.5"
                inputMode="decimal"
                {...priceField}
                disabled={hidePrice}
                className="w-[calc(5ch+1.5rem)] shrink-0 text-right [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              />
            </SettingRow>

            <SettingSwitch
              id="ignore-milliseconds"
              label="Ignorar milissegundos"
              description={
                hidePrice
                  ? "Remove os milissegundos da exibição."
                  : "Remove os milissegundos da exibição e do cálculo de valor."
              }
              checked={ignoreMilliseconds}
              onCheckedChange={(checked) =>
                setSetting("ignoreMilliseconds", checked)
              }
            />

            <SettingSwitch
              id="hide-tags"
              label="Esconder tags"
              description="Oculta a funcionalidade de tags na tela inicial e nos projetos. As tags de cada projeto continuam salvas e voltam a aparecer se você desativar esta opção."
              checked={hideTags}
              onCheckedChange={(checked) => setSetting("hideTags", checked)}
            />

            <SettingSwitch
              id="show-lap-numbers"
              label="Numerar voltas"
              description="Mostra a posição de cada volta ao lado dela, na tela do projeto e na lista de todas as voltas."
              checked={showLapNumbers}
              onCheckedChange={(checked) =>
                setSetting("showLapNumbers", checked)
              }
            />

            {showLapNumbers && (
              <div className="-mt-4 pl-4">
                <SettingRow id="first-lap-number" label="Começar em">
                  <SegmentedControl
                    id="first-lap-number"
                    aria-label="Começar em"
                    value={lapNumbersStartAtZero ? "0" : "1"}
                    onValueChange={(value) =>
                      setSetting("lapNumbersStartAtZero", value === "0")
                    }
                  >
                    <SegmentedControlItem value="0">0</SegmentedControlItem>
                    <SegmentedControlItem value="1">1</SegmentedControlItem>
                  </SegmentedControl>
                </SettingRow>
              </div>
            )}

            <LapNameTemplateField
              template={lapNameTemplate}
              onChange={(value) => setSetting("lapNameTemplate", value)}
            />
          </CardContent>
        </Card>

        <BackupCard />
      </div>
    </PageContainer>
  );
}
