export type CharacterRigType = "R6" | "R15" | "Custom";

export interface CharacterAnimationProfile {
  readonly mode: "DefaultR6Humanoid";
  readonly idleAnimationId?: string;
  readonly runAnimationId?: string;
  readonly deathAnimationId?: string;
}

export interface CharacterAssetProvenance {
  readonly source: string;
  readonly securityAudited: boolean;
  readonly rightsStatus: string;
}

export interface CharacterPresentationEntry {
  readonly characterId: string;
  readonly familyId: string;
  readonly formId: string;
  readonly displayName: string;
  readonly modelAssetPath: string;
  readonly studioModelNames: readonly string[];
  readonly rigType: CharacterRigType;
  readonly scale: number;
  readonly rootPartName: string;
  readonly skillOriginAttachment: string;
  readonly hurtboxAttachment: string;
  readonly animationProfile: CharacterAnimationProfile;
  readonly vfxProfileId: string;
  readonly portraitAssetId?: string;
  readonly provenance: CharacterAssetProvenance;
}

export const CHARACTER_PRESENTATION_REGISTRY: Readonly<Record<string, CharacterPresentationEntry>> =
  {
    char_rubber_brawler_base: {
      characterId: "char_rubber_brawler_base",
      familyId: "fam_rubber_brawler",
      formId: "form_rubber_base",
      displayName: "Rubber Brawler",
      modelAssetPath: "assets/studio/StarterCharacter.rbxmx",
      studioModelNames: ["char_rubber_brawler_base", "StarterCharacter"],
      rigType: "R6",
      scale: 1,
      rootPartName: "HumanoidRootPart",
      skillOriginAttachment: "RightGripAttachment",
      hurtboxAttachment: "RootAttachment",
      animationProfile: {
        mode: "DefaultR6Humanoid",
      },
      vfxProfileId: "vfx_elastic_jab_base",
      portraitAssetId: undefined,
      provenance: {
        source: "Repository studio model (assets/studio/StarterCharacter.rbxmx)",
        securityAudited: true,
        rightsStatus: "Internal prototype only; replace before public release",
      },
    },
  };

export function getCharacterPresentation(
  characterId: string,
): CharacterPresentationEntry | undefined {
  return CHARACTER_PRESENTATION_REGISTRY[characterId];
}
