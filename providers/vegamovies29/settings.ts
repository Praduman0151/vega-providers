import { ProviderContext, SettingsField } from "../types";

export const getSettingsSchema = async function ({
  providerContext,
}: {
  providerContext: ProviderContext;
}): Promise<SettingsField[]> {
  return [
    {
      key: "baseUrlOverride",
      type: "text",
      label: "Custom Domain / Mirror URL",
      description: "Site rotates mirrors (vegamovies29.co.in, vegamovies28.co.in, ...). Change if this one stops working.",
      placeholder: "https://vegamovies29.co.in",
      defaultValue: "https://vegamovies29.co.in",
    },
  ];
};
