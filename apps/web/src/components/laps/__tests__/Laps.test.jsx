import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MAX_LAP_NAME_LENGTH } from "@cronoz/shared";
import { Laps } from "@/components/laps/Laps.jsx";
import { SettingsProvider } from "@/providers/SettingsProvider.jsx";
import db from "@/services/db.js";
import settingsRepository from "@/services/settingsRepository.js";

async function startRename(lapIndex = 0) {
  const menuTriggers = screen.getAllByTitle("Mais opções");
  await userEvent.click(menuTriggers[lapIndex]);
  const renameItem = await screen.findByRole("menuitem", { name: "Renomear" });
  await userEvent.click(renameItem);
}

const mockLaps = [
  { id: "lap-1", name: "Lap #1", lapTime: 3000 },
  { id: "lap-2", name: "Lap #2", lapTime: 5000 },
];

async function openLapMenu(lapIndex) {
  const menuTriggers = screen.getAllByTitle("Mais opções");
  await userEvent.click(menuTriggers[lapIndex]);
}

describe("Laps", () => {
  it("renders all laps with their names", () => {
    render(
      <Laps laps={mockLaps} onRenameLap={vi.fn()} onDeleteLap={vi.fn()} />,
    );

    expect(screen.getByText("Lap #1")).toBeInTheDocument();
    expect(screen.getByText("Lap #2")).toBeInTheDocument();
  });

  it("renders each lap as its own card", () => {
    const { container } = render(
      <Laps laps={mockLaps} onRenameLap={vi.fn()} onDeleteLap={vi.fn()} />,
    );

    expect(container.querySelectorAll("[data-slot='card']")).toHaveLength(
      mockLaps.length,
    );
  });

  it("constrains the rows to the viewport width", () => {
    const { container } = render(
      <Laps laps={mockLaps} onRenameLap={vi.fn()} onDeleteLap={vi.fn()} />,
    );

    // Radix wraps the children in a div styled inline as a table, which sizes
    // to max-content: rows stretch to fit the longest name instead of the name
    // truncating. Guard both halves: if Radix ever drops the table, the
    // override below is dead weight and this fails loudly.
    const viewport = container.querySelector(
      "[data-slot='scroll-area-viewport']",
    );
    expect(viewport.firstChild).toHaveStyle({ display: "table" });
    expect(viewport).toHaveClass("[&>div]:block!");
  });

  function lapTimeCells(container) {
    return [...container.querySelectorAll(".cursor-pointer")].filter(
      (_, i) => i % 2 === 1,
    );
  }

  it("width-locks the lap time column, not the accumulated one", () => {
    const { container } = render(
      <Laps laps={mockLaps} onRenameLap={vi.fn()} onDeleteLap={vi.fn()} />,
    );

    const accumulated = [...container.querySelectorAll(".cursor-pointer")]
      .filter((_, i) => i % 2 === 0)
      .map((cell) => cell.className);

    expect(accumulated.every((c) => !/\bw-\[/.test(c))).toBe(true);
    lapTimeCells(container).forEach((cell) =>
      expect(cell).toHaveStyle({ width: "4.5ch" }),
    );
  });

  it("reserves room for hours only when a lap actually runs that long", () => {
    const { container, rerender } = render(
      <Laps laps={mockLaps} onRenameLap={vi.fn()} onDeleteLap={vi.fn()} />,
    );

    lapTimeCells(container).forEach((cell) =>
      expect(cell).toHaveStyle({ width: "4.5ch" }),
    );

    rerender(
      <Laps
        laps={[
          ...mockLaps,
          { id: "lap-3", name: "Lap #3", lapTime: 3_600_000 },
        ]}
        onRenameLap={vi.fn()}
        onDeleteLap={vi.fn()}
      />,
    );

    // Every row widens, not just the long one, otherwise they stop aligning.
    const widened = lapTimeCells(container);
    expect(widened).toHaveLength(3);
    widened.forEach((cell) => expect(cell).toHaveStyle({ width: "7ch" }));
  });

  it("makes the name the only part of the row that gives", () => {
    render(
      <Laps laps={mockLaps} onRenameLap={vi.fn()} onDeleteLap={vi.fn()} />,
    );

    // jsdom has no layout, so the ellipsis can't be observed directly; assert
    // the rule that produces it. `truncate` is inert on a flex item without
    // min-w-0: the span then refuses to shrink past its longest word, spilling
    // over the card and shoving the times off-screen on a narrow phone.
    expect(screen.getByText("Lap #1")).toHaveClass(
      "truncate",
      "min-w-0",
      "flex-1",
    );
  });

  it("renders the add-lap form as an extra card", () => {
    const { container } = render(
      <Laps
        laps={mockLaps}
        onRenameLap={vi.fn()}
        onDeleteLap={vi.fn()}
        isAddingLap
        addLapName="3º Corte"
        onAddLapNameChange={vi.fn()}
        onConfirmAddLap={vi.fn()}
        onCancelAddLap={vi.fn()}
      />,
    );

    expect(container.querySelectorAll("[data-slot='card']")).toHaveLength(
      mockLaps.length + 1,
    );
  });

  it("renders empty when laps is empty", () => {
    const { container } = render(
      <Laps laps={[]} onRenameLap={vi.fn()} onDeleteLap={vi.fn()} />,
    );

    expect(container.querySelectorAll("[title='Mais opções']")).toHaveLength(0);
  });

  it("opens rename input when 'Renomear' is selected in the lap menu", async () => {
    render(
      <Laps laps={mockLaps} onRenameLap={vi.fn()} onDeleteLap={vi.fn()} />,
    );

    await openLapMenu(0);
    const renameItem = await screen.findByRole("menuitem", {
      name: "Renomear",
    });
    await userEvent.click(renameItem);

    expect(screen.getByDisplayValue("Lap #1")).toBeInTheDocument();
  });

  it("caps the rename field at the sync limit", async () => {
    render(
      <Laps laps={mockLaps} onRenameLap={vi.fn()} onDeleteLap={vi.fn()} />,
    );

    await startRename(0);

    expect(screen.getByDisplayValue("Lap #1")).toHaveAttribute(
      "maxLength",
      String(MAX_LAP_NAME_LENGTH),
    );
  });

  it("keeps the card the same height while renaming", async () => {
    render(
      <Laps laps={mockLaps} onRenameLap={vi.fn()} onDeleteLap={vi.fn()} />,
    );

    await startRename(0);

    // -my-1 pulls the icon-xs (28px) Save/Cancel buttons back down to the
    // resting row's text height, otherwise the card grows entering rename.
    const form = screen.getByDisplayValue("Lap #1").closest("form");
    expect(form).toHaveClass("-my-1");
  });

  it("calls onRenameLap on submit", async () => {
    const onRenameLap = vi.fn();
    render(
      <Laps laps={mockLaps} onRenameLap={onRenameLap} onDeleteLap={vi.fn()} />,
    );

    await openLapMenu(0);
    const renameItem = await screen.findByRole("menuitem", {
      name: "Renomear",
    });
    await userEvent.click(renameItem);

    const input = screen.getByDisplayValue("Lap #1");
    await userEvent.clear(input);
    await userEvent.type(input, "Custom Name{Enter}");

    expect(onRenameLap).toHaveBeenCalledWith("lap-1", "Custom Name");
  });

  it("cancels rename on Escape", async () => {
    render(
      <Laps laps={mockLaps} onRenameLap={vi.fn()} onDeleteLap={vi.fn()} />,
    );

    await openLapMenu(0);
    const renameItem = await screen.findByRole("menuitem", {
      name: "Renomear",
    });
    await userEvent.click(renameItem);

    const input = screen.getByDisplayValue("Lap #1");
    await userEvent.keyboard("{Escape}");

    expect(input).not.toBeInTheDocument();
    expect(screen.getByText("Lap #1")).toBeInTheDocument();
  });

  it("saves the rename when the ✓ button is clicked", async () => {
    const onRenameLap = vi.fn();
    render(
      <Laps laps={mockLaps} onRenameLap={onRenameLap} onDeleteLap={vi.fn()} />,
    );

    await startRename(0);
    const input = screen.getByDisplayValue("Lap #1");
    await userEvent.clear(input);
    await userEvent.type(input, "Custom Name");
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));

    expect(onRenameLap).toHaveBeenCalledWith("lap-1", "Custom Name");
  });

  it("cancels the rename when the ✕ button is clicked", async () => {
    const onRenameLap = vi.fn();
    render(
      <Laps laps={mockLaps} onRenameLap={onRenameLap} onDeleteLap={vi.fn()} />,
    );

    await startRename(0);
    const input = screen.getByDisplayValue("Lap #1");
    await userEvent.clear(input);
    await userEvent.type(input, "Discarded");
    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));

    expect(onRenameLap).not.toHaveBeenCalled();
    expect(input).not.toBeInTheDocument();
    expect(screen.getByText("Lap #1")).toBeInTheDocument();
  });

  it("commits the rename when the field loses focus", async () => {
    const onRenameLap = vi.fn();
    render(
      <Laps laps={mockLaps} onRenameLap={onRenameLap} onDeleteLap={vi.fn()} />,
    );

    await startRename(0);
    const input = screen.getByDisplayValue("Lap #1");
    await userEvent.clear(input);
    await userEvent.type(input, "Custom Name");
    fireEvent.blur(input);

    expect(onRenameLap).toHaveBeenCalledWith("lap-1", "Custom Name");
  });

  it("discards the rename when the field loses focus while empty", async () => {
    const onRenameLap = vi.fn();
    render(
      <Laps laps={mockLaps} onRenameLap={onRenameLap} onDeleteLap={vi.fn()} />,
    );

    await startRename(0);
    const input = screen.getByDisplayValue("Lap #1");
    await userEvent.clear(input);
    fireEvent.blur(input);

    expect(onRenameLap).not.toHaveBeenCalled();
    expect(screen.getByText("Lap #1")).toBeInTheDocument();
  });

  it("confirms adding a lap when the ✓ button is clicked", async () => {
    const onConfirmAddLap = vi.fn();
    render(
      <Laps
        laps={mockLaps}
        onRenameLap={vi.fn()}
        onDeleteLap={vi.fn()}
        isAddingLap
        addLapName="3º Corte"
        onAddLapNameChange={vi.fn()}
        onConfirmAddLap={onConfirmAddLap}
        onCancelAddLap={vi.fn()}
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));

    expect(onConfirmAddLap).toHaveBeenCalled();
  });

  it("calls onDeleteLap after confirming deletion", async () => {
    const onDeleteLap = vi.fn().mockResolvedValue({ undo: vi.fn() });
    render(
      <Laps laps={mockLaps} onRenameLap={vi.fn()} onDeleteLap={onDeleteLap} />,
    );

    await openLapMenu(0);
    const deleteItem = await screen.findByRole("menuitem", { name: "Apagar" });
    await userEvent.click(deleteItem);

    expect(onDeleteLap).not.toHaveBeenCalled();

    const confirmButton = await screen.findByRole("button", { name: "Apagar" });
    await userEvent.click(confirmButton);

    expect(onDeleteLap).toHaveBeenCalledWith("lap-1");
  });

  it("copies a time without bubbling the click to a parent handler", async () => {
    const writeText = vi.fn().mockResolvedValue();
    Object.assign(navigator, { clipboard: { writeText } });
    const onParentClick = vi.fn();

    const { container } = render(
      <div onClick={onParentClick}>
        <Laps laps={mockLaps} onRenameLap={vi.fn()} onDeleteLap={vi.fn()} />
      </div>,
    );

    const [timeCell] = container.querySelectorAll(".cursor-pointer");
    await userEvent.click(timeCell);

    expect(writeText).toHaveBeenCalled();
    expect(onParentClick).not.toHaveBeenCalled();
  });

  it("does not call onDeleteLap when deletion is cancelled", async () => {
    const onDeleteLap = vi.fn();
    render(
      <Laps laps={mockLaps} onRenameLap={vi.fn()} onDeleteLap={onDeleteLap} />,
    );

    await openLapMenu(0);
    const deleteItem = await screen.findByRole("menuitem", { name: "Apagar" });
    await userEvent.click(deleteItem);

    const cancelButton = await screen.findByRole("button", {
      name: "Cancelar",
    });
    await userEvent.click(cancelButton);

    expect(onDeleteLap).not.toHaveBeenCalled();
  });

  // Radix opens on pointerdown, so a finger landing on the trigger to scroll
  // used to open the menu mid-drag and freeze the list behind it. The browser
  // never fires the click once that gesture becomes a scroll.
  it("does not open the menu on pointer-down alone", async () => {
    render(
      <Laps laps={mockLaps} onRenameLap={vi.fn()} onDeleteLap={vi.fn()} />,
    );

    const [trigger] = screen.getAllByTitle("Mais opções");
    fireEvent.pointerDown(trigger);

    await waitFor(() =>
      expect(
        screen.queryByRole("menuitem", { name: "Renomear" }),
      ).not.toBeInTheDocument(),
    );
  });

  it("opens the menu on a tap", async () => {
    render(
      <Laps laps={mockLaps} onRenameLap={vi.fn()} onDeleteLap={vi.fn()} />,
    );

    await openLapMenu(0);

    expect(
      await screen.findByRole("menuitem", { name: "Renomear" }),
    ).toBeInTheDocument();
  });
});

describe("Laps numbering", () => {
  beforeEach(async () => {
    await db.settings.clear();
  });

  function renderWithSettings(props) {
    return render(
      <SettingsProvider>
        <Laps
          laps={mockLaps}
          onRenameLap={vi.fn()}
          onDeleteLap={vi.fn()}
          {...props}
        />
      </SettingsProvider>,
    );
  }

  it("shows no numbers by default", async () => {
    const { container } = renderWithSettings();

    await screen.findByText("Lap #1");
    expect(container.querySelector("[data-lap-number]")).toBeNull();
  });

  it("numbers laps oldest first and gives the lap being added the next one", async () => {
    await settingsRepository.set("showLapNumbers", true);
    const { container } = renderWithSettings({ isAddingLap: true });

    await waitFor(() =>
      expect(container.querySelector("[data-lap-number]")).not.toBeNull(),
    );
    const numbers = [...container.querySelectorAll("[data-lap-number]")];
    expect(numbers.map((number) => number.textContent)).toEqual([
      "Volta 3",
      "Volta 2",
      "Volta 1",
    ]);
    expect(numbers[2].parentElement).toHaveTextContent("Lap #2");
  });

  it("starts the count at zero, the lap being added included, when asked", async () => {
    await settingsRepository.set("showLapNumbers", true);
    await settingsRepository.set("lapNumbersStartAtZero", true);
    const { container } = renderWithSettings({ isAddingLap: true });

    await waitFor(() =>
      expect(container.querySelector("[data-lap-number]")).toHaveTextContent(
        "Volta 2",
      ),
    );
    const numbers = [...container.querySelectorAll("[data-lap-number]")];
    expect(numbers.map((number) => number.textContent)).toEqual([
      "Volta 2",
      "Volta 1",
      "Volta 0",
    ]);
  });
});
