import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { UI_TOKENS } from "../client/ui/theme/tokens.ts";
import {
  buildViewportProjection,
  calculateViewportScale,
  classifyDeviceFormFactor,
} from "../client/ui/viewport.ts";
import {
  countRecords,
  dismissTopModalRecord,
  getTopModalRecord,
  isDismissKeyName,
  pushModalRecord,
  removeModalRecordById,
} from "../client/ui/navigation/modalStack.ts";

const root = new URL("../../", import.meta.url);

test("UI_TOKENS matches agent.md design system and rarity palette", () => {
  assert.equal(UI_TOKENS.colors.background.hex, "#10121C");
  assert.equal(UI_TOKENS.colors.surface.hex, "#1C2030");
  assert.equal(UI_TOKENS.colors.primary.hex, "#7C3AED");
  assert.equal(UI_TOKENS.colors.accent.hex, "#FBBF24");
  assert.equal(UI_TOKENS.colors.success.hex, "#22C55E");
  assert.equal(UI_TOKENS.colors.danger.hex, "#EF4444");
  assert.equal(UI_TOKENS.colors.info.hex, "#38BDF8");
  assert.equal(UI_TOKENS.colors.text.hex, "#F1F5F9");

  assert.deepEqual(UI_TOKENS.spacing, { xs: 4, sm: 8, md: 16, lg: 24 });
  assert.deepEqual(UI_TOKENS.corner, { sm: 8, md: 10, lg: 12 });
  assert.deepEqual(UI_TOKENS.animationMs, { fast: 150, normal: 200, slow: 250 });

  assert.equal(UI_TOKENS.rarity.Common.label, "Common");
  assert.equal(UI_TOKENS.rarity.Rare.label, "Rare");
  assert.equal(UI_TOKENS.rarity.Epic.label, "Epic");
  assert.equal(UI_TOKENS.rarity.Legendary.label, "Legendary");
  assert.equal(UI_TOKENS.rarity.Mythic.label, "Mythic");
  assert.equal(UI_TOKENS.rarity.Secret.label, "Secret");
});

test("viewport scaling and form factor handle desktop, tablet, mobile, and invalid inputs", () => {
  const desktop = buildViewportProjection(1920, 1080);
  assert.equal(desktop.scale, 1);
  assert.equal(desktop.formFactor, "desktop");

  const hd = buildViewportProjection(1280, 720);
  assert.ok(Math.abs(hd.scale - 720 / 1080) < 0.0001);
  assert.equal(hd.formFactor, "tablet");

  const mobilePortrait = buildViewportProjection(390, 844);
  assert.equal(mobilePortrait.formFactor, "mobile");
  assert.equal(mobilePortrait.scale, 0.55);

  const mobileLandscape = buildViewportProjection(844, 390);
  assert.equal(mobileLandscape.formFactor, "mobile");
  assert.equal(mobileLandscape.scale, 0.55);

  const tinyMobile = buildViewportProjection(320, 568);
  assert.equal(tinyMobile.formFactor, "mobile");
  assert.equal(tinyMobile.scale, 0.55);

  assert.equal(calculateViewportScale(0, 0), 1);
  assert.equal(calculateViewportScale(-100, 500), 1);
  assert.equal(calculateViewportScale(Number.NaN, 1080), 1);
  assert.equal(calculateViewportScale(Number.POSITIVE_INFINITY, 1080), 1);
  assert.equal(classifyDeviceFormFactor(0, 0), "desktop");
});

test("modalStack opens and closes nested modals in strict LIFO order with Esc/B support", () => {
  let stack = pushModalRecord([], { id: "modal_first", title: "First", dismissible: true });
  stack = pushModalRecord(stack, { id: "modal_second", title: "Second", dismissible: true });

  assert.equal(countRecords(stack), 2);
  assert.equal(getTopModalRecord(stack)?.id, "modal_second");

  assert.equal(isDismissKeyName("Escape"), true);
  assert.equal(isDismissKeyName("ButtonB"), true);
  assert.equal(isDismissKeyName("Space"), false);

  const firstDismiss = dismissTopModalRecord(stack);
  assert.equal(firstDismiss.removed?.id, "modal_second");
  assert.equal(countRecords(firstDismiss.nextStack), 1);
  assert.equal(getTopModalRecord(firstDismiss.nextStack)?.id, "modal_first");

  const secondDismiss = dismissTopModalRecord(firstDismiss.nextStack);
  assert.equal(secondDismiss.removed?.id, "modal_first");
  assert.equal(countRecords(secondDismiss.nextStack), 0);
  assert.equal(getTopModalRecord(secondDismiss.nextStack), undefined);
});

test("modalStack protects non-dismissible modals from Esc/B while allowing explicit close", () => {
  let stack = pushModalRecord([], { id: "modal_base", dismissible: true });
  stack = pushModalRecord(stack, { id: "modal_locked", dismissible: false });

  const blockedDismiss = dismissTopModalRecord(stack);
  assert.equal(blockedDismiss.removed, undefined);
  assert.equal(countRecords(blockedDismiss.nextStack), 2);

  const explicitClose = removeModalRecordById(blockedDismiss.nextStack, "modal_locked");
  assert.equal(explicitClose.removed?.id, "modal_locked");
  assert.equal(getTopModalRecord(explicitClose.nextStack)?.id, "modal_base");
});

test("roblox-ts compiled Luau outputs exist for S1-C2 UI core", () => {
  const expectedOutputs = [
    "out/foundation/client/main.client.luau",
    "out/foundation/client/ui/AppRoot.luau",
    "out/foundation/client/ui/mountAppRoot.luau",
    "out/foundation/client/ui/theme/tokens.luau",
    "out/foundation/client/ui/theme/ThemeProvider.luau",
    "out/foundation/client/ui/navigation/modalStack.luau",
    "out/foundation/client/ui/navigation/NavigationProvider.luau",
    "out/foundation/client/ui/stores/uiStore.luau",
    "out/foundation/client/ui/hooks/useAtom.luau",
  ];

  for (const relPath of expectedOutputs) {
    assert.ok(existsSync(new URL(relPath, root)), `Missing compiled output: ${relPath}`);
  }
});
