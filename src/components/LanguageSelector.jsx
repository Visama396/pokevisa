import { useEffect, useState } from "react";
import { Globe } from "lucide-react";
import { getLanguage, setLanguage, subscribe, LANGUAGES } from "../stores/language";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Site-wide language picker. Uses the shadcn/Base UI Select so the dropdown is
// portaled above sticky panels (e.g. the 1v1 Battle conditions bar) instead of
// being clipped or covered by higher-z content on the page.
const LANGUAGE_ITEMS = LANGUAGES.map(({ code, label }) => ({ value: code, label }));

export default function LanguageSelector() {
  const [lang, setLang] = useState(getLanguage());

  useEffect(() => subscribe(setLang), []);

  return (
    <Select
      items={LANGUAGE_ITEMS}
      value={lang}
      onValueChange={(next) => {
        if (!next) return;
        setLanguage(next);
        setLang(next);
      }}
    >
      <SelectTrigger
        size="sm"
        aria-label="Language"
        className="w-fit gap-1.5 rounded-lg border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs text-slate-300 transition-colors hover:bg-slate-700 hover:text-white focus-visible:border-slate-500 focus-visible:ring-2 focus-visible:ring-slate-500/30 [&_svg]:text-slate-400"
      >
        <Globe className="size-3.5 shrink-0" aria-hidden="true" />
        <SelectValue />
      </SelectTrigger>
      <SelectContent
        align="end"
        className="w-max min-w-(--anchor-width) border border-slate-700 bg-slate-900 text-slate-100 shadow-xl shadow-black/40 ring-0 [&_[data-slot=select-scroll-up-button]]:bg-slate-900 [&_[data-slot=select-scroll-down-button]]:bg-slate-900"
      >
        {LANGUAGE_ITEMS.map((item) => (
          <SelectItem
            key={item.value}
            value={item.value}
            className="focus:bg-slate-800 focus:text-slate-100 data-highlighted:bg-slate-800 data-highlighted:text-slate-100"
          >
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
