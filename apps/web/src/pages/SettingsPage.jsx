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
import { Label } from "@/components/ui/label.jsx";
import { Switch } from "@/components/ui/switch.jsx";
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
import { LapNameTemplateField } from "@/components/laps/LapNameTemplateField.jsx";

export default function SettingsPage() {
  const hourlyPrice = useHourlyPrice();
  const ignoreMilliseconds = useIgnoreMilliseconds();
  const hideTags = useHideTags();
  const hidePrice = useHidePrice();
  const showLapNumbers = useShowLapNumbers();
  const { lapNameTemplate } = useSettings();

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

        <Card>
          <CardHeader>
            <CardTitle>Preferências</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-8">
            <div className="flex items-start justify-between gap-4">
              <div className="flex flex-col gap-1">
                <Label htmlFor="hide-price">Esconder valor</Label>
                <p className="text-xs text-muted-foreground">
                  Mostra só o tempo, sem o valor calculado. O valor por hora
                  continua salvo.
                </p>
              </div>
              <Switch
                id="hide-price"
                checked={hidePrice}
                onCheckedChange={(checked) => setSetting("hidePrice", checked)}
              />
            </div>

            <div className="flex items-start justify-between gap-4">
              <div className="flex flex-col gap-1">
                <Label htmlFor="hourly-price">Valor por hora</Label>
                <p className="text-xs text-muted-foreground">
                  Usado para calcular o valor de cada projeto com base no tempo.
                </p>
              </div>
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
            </div>

            <div className="flex items-start justify-between gap-4">
              <div className="flex flex-col gap-1">
                <Label htmlFor="ignore-milliseconds">
                  Ignorar milissegundos
                </Label>
                <p className="text-xs text-muted-foreground">
                  {hidePrice
                    ? "Remove os milissegundos da exibição."
                    : "Remove os milissegundos da exibição e do cálculo de valor."}
                </p>
              </div>
              <Switch
                id="ignore-milliseconds"
                checked={ignoreMilliseconds}
                onCheckedChange={(checked) =>
                  setSetting("ignoreMilliseconds", checked)
                }
              />
            </div>

            <div className="flex items-start justify-between gap-4">
              <div className="flex flex-col gap-1">
                <Label htmlFor="hide-tags">Esconder tags</Label>
                <p className="text-xs text-muted-foreground">
                  Oculta a funcionalidade de tags na tela inicial e nos
                  projetos. As tags de cada projeto continuam salvas e voltam a
                  aparecer se você desativar esta opção.
                </p>
              </div>
              <Switch
                id="hide-tags"
                checked={hideTags}
                onCheckedChange={(checked) => setSetting("hideTags", checked)}
              />
            </div>

            <div className="flex items-start justify-between gap-4">
              <div className="flex flex-col gap-1">
                <Label htmlFor="show-lap-numbers">Numerar voltas</Label>
                <p className="text-xs text-muted-foreground">
                  Mostra a posição de cada volta ao lado dela, na tela do
                  projeto e na lista de todas as voltas.
                </p>
              </div>
              <Switch
                id="show-lap-numbers"
                checked={showLapNumbers}
                onCheckedChange={(checked) =>
                  setSetting("showLapNumbers", checked)
                }
              />
            </div>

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
