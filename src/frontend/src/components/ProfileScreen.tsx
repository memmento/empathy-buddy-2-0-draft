import { AlertTriangle, ArrowLeft, Check, Trash2, X } from "lucide-react";
import React, { useState, useEffect } from "react";
import {
  useDeleteMyAccount,
  useGetUserCountsByCountry,
  useGetUserCountsByLanguage,
  useGetUserPreferences,
  useUpdateUserPreferences,
} from "../hooks/useQueries";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "./ui/alert-dialog";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "./ui/command";
import { Label } from "./ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { ScrollArea } from "./ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";

interface ProfileScreenProps {
  userId: string;
  onClose: () => void;
  onAccountDeleted: () => void;
}

// Comprehensive list of countries with ISO codes
const COUNTRIES = [
  { code: "AF", name: "Afghanistan" },
  { code: "AL", name: "Albania" },
  { code: "DZ", name: "Algeria" },
  { code: "AD", name: "Andorra" },
  { code: "AO", name: "Angola" },
  { code: "AG", name: "Antigua and Barbuda" },
  { code: "AR", name: "Argentina" },
  { code: "AM", name: "Armenia" },
  { code: "AU", name: "Australia" },
  { code: "AT", name: "Austria" },
  { code: "AZ", name: "Azerbaijan" },
  { code: "BS", name: "Bahamas" },
  { code: "BH", name: "Bahrain" },
  { code: "BD", name: "Bangladesh" },
  { code: "BB", name: "Barbados" },
  { code: "BY", name: "Belarus" },
  { code: "BE", name: "Belgium" },
  { code: "BZ", name: "Belize" },
  { code: "BJ", name: "Benin" },
  { code: "BT", name: "Bhutan" },
  { code: "BO", name: "Bolivia" },
  { code: "BA", name: "Bosnia and Herzegovina" },
  { code: "BW", name: "Botswana" },
  { code: "BR", name: "Brazil" },
  { code: "BN", name: "Brunei" },
  { code: "BG", name: "Bulgaria" },
  { code: "BF", name: "Burkina Faso" },
  { code: "BI", name: "Burundi" },
  { code: "KH", name: "Cambodia" },
  { code: "CM", name: "Cameroon" },
  { code: "CA", name: "Canada" },
  { code: "CV", name: "Cape Verde" },
  { code: "CF", name: "Central African Republic" },
  { code: "TD", name: "Chad" },
  { code: "CL", name: "Chile" },
  { code: "CN", name: "China" },
  { code: "CO", name: "Colombia" },
  { code: "KM", name: "Comoros" },
  { code: "CG", name: "Congo" },
  { code: "CD", name: "Congo (Democratic Republic)" },
  { code: "CR", name: "Costa Rica" },
  { code: "HR", name: "Croatia" },
  { code: "CU", name: "Cuba" },
  { code: "CY", name: "Cyprus" },
  { code: "CZ", name: "Czech Republic" },
  { code: "DK", name: "Denmark" },
  { code: "DJ", name: "Djibouti" },
  { code: "DM", name: "Dominica" },
  { code: "DO", name: "Dominican Republic" },
  { code: "EC", name: "Ecuador" },
  { code: "EG", name: "Egypt" },
  { code: "SV", name: "El Salvador" },
  { code: "GQ", name: "Equatorial Guinea" },
  { code: "ER", name: "Eritrea" },
  { code: "EE", name: "Estonia" },
  { code: "ET", name: "Ethiopia" },
  { code: "FJ", name: "Fiji" },
  { code: "FI", name: "Finland" },
  { code: "FR", name: "France" },
  { code: "GA", name: "Gabon" },
  { code: "GM", name: "Gambia" },
  { code: "GE", name: "Georgia" },
  { code: "DE", name: "Germany" },
  { code: "GH", name: "Ghana" },
  { code: "GR", name: "Greece" },
  { code: "GD", name: "Grenada" },
  { code: "GT", name: "Guatemala" },
  { code: "GN", name: "Guinea" },
  { code: "GW", name: "Guinea-Bissau" },
  { code: "GY", name: "Guyana" },
  { code: "HT", name: "Haiti" },
  { code: "HN", name: "Honduras" },
  { code: "HU", name: "Hungary" },
  { code: "IS", name: "Iceland" },
  { code: "IN", name: "India" },
  { code: "ID", name: "Indonesia" },
  { code: "IR", name: "Iran" },
  { code: "IQ", name: "Iraq" },
  { code: "IE", name: "Ireland" },
  { code: "IL", name: "Israel" },
  { code: "IT", name: "Italy" },
  { code: "CI", name: "Ivory Coast" },
  { code: "JM", name: "Jamaica" },
  { code: "JP", name: "Japan" },
  { code: "JO", name: "Jordan" },
  { code: "KZ", name: "Kazakhstan" },
  { code: "KE", name: "Kenya" },
  { code: "KI", name: "Kiribati" },
  { code: "KP", name: "Korea (North)" },
  { code: "KR", name: "Korea (South)" },
  { code: "KW", name: "Kuwait" },
  { code: "KG", name: "Kyrgyzstan" },
  { code: "LA", name: "Laos" },
  { code: "LV", name: "Latvia" },
  { code: "LB", name: "Lebanon" },
  { code: "LS", name: "Lesotho" },
  { code: "LR", name: "Liberia" },
  { code: "LY", name: "Libya" },
  { code: "LI", name: "Liechtenstein" },
  { code: "LT", name: "Lithuania" },
  { code: "LU", name: "Luxembourg" },
  { code: "MK", name: "North Macedonia" },
  { code: "MG", name: "Madagascar" },
  { code: "MW", name: "Malawi" },
  { code: "MY", name: "Malaysia" },
  { code: "MV", name: "Maldives" },
  { code: "ML", name: "Mali" },
  { code: "MT", name: "Malta" },
  { code: "MH", name: "Marshall Islands" },
  { code: "MR", name: "Mauritania" },
  { code: "MU", name: "Mauritius" },
  { code: "MX", name: "Mexico" },
  { code: "FM", name: "Micronesia" },
  { code: "MD", name: "Moldova" },
  { code: "MC", name: "Monaco" },
  { code: "MN", name: "Mongolia" },
  { code: "ME", name: "Montenegro" },
  { code: "MA", name: "Morocco" },
  { code: "MZ", name: "Mozambique" },
  { code: "MM", name: "Myanmar" },
  { code: "NA", name: "Namibia" },
  { code: "NR", name: "Nauru" },
  { code: "NP", name: "Nepal" },
  { code: "NL", name: "Netherlands" },
  { code: "NZ", name: "New Zealand" },
  { code: "NI", name: "Nicaragua" },
  { code: "NE", name: "Niger" },
  { code: "NG", name: "Nigeria" },
  { code: "NO", name: "Norway" },
  { code: "OM", name: "Oman" },
  { code: "PK", name: "Pakistan" },
  { code: "PW", name: "Palau" },
  { code: "PA", name: "Panama" },
  { code: "PG", name: "Papua New Guinea" },
  { code: "PY", name: "Paraguay" },
  { code: "PE", name: "Peru" },
  { code: "PH", name: "Philippines" },
  { code: "PL", name: "Poland" },
  { code: "PT", name: "Portugal" },
  { code: "QA", name: "Qatar" },
  { code: "RO", name: "Romania" },
  { code: "RU", name: "Russia" },
  { code: "RW", name: "Rwanda" },
  { code: "KN", name: "Saint Kitts and Nevis" },
  { code: "LC", name: "Saint Lucia" },
  { code: "VC", name: "Saint Vincent and the Grenadines" },
  { code: "WS", name: "Samoa" },
  { code: "SM", name: "San Marino" },
  { code: "ST", name: "Sao Tome and Principe" },
  { code: "SA", name: "Saudi Arabia" },
  { code: "SN", name: "Senegal" },
  { code: "RS", name: "Serbia" },
  { code: "SC", name: "Seychelles" },
  { code: "SL", name: "Sierra Leone" },
  { code: "SG", name: "Singapore" },
  { code: "SK", name: "Slovakia" },
  { code: "SI", name: "Slovenia" },
  { code: "SB", name: "Solomon Islands" },
  { code: "SO", name: "Somalia" },
  { code: "ZA", name: "South Africa" },
  { code: "SS", name: "South Sudan" },
  { code: "ES", name: "Spain" },
  { code: "LK", name: "Sri Lanka" },
  { code: "SD", name: "Sudan" },
  { code: "SR", name: "Suriname" },
  { code: "SZ", name: "Eswatini" },
  { code: "SE", name: "Sweden" },
  { code: "CH", name: "Switzerland" },
  { code: "SY", name: "Syria" },
  { code: "TW", name: "Taiwan" },
  { code: "TJ", name: "Tajikistan" },
  { code: "TZ", name: "Tanzania" },
  { code: "TH", name: "Thailand" },
  { code: "TL", name: "Timor-Leste" },
  { code: "TG", name: "Togo" },
  { code: "TO", name: "Tonga" },
  { code: "TT", name: "Trinidad and Tobago" },
  { code: "TN", name: "Tunisia" },
  { code: "TR", name: "Turkey" },
  { code: "TM", name: "Turkmenistan" },
  { code: "TV", name: "Tuvalu" },
  { code: "UG", name: "Uganda" },
  { code: "UA", name: "Ukraine" },
  { code: "AE", name: "United Arab Emirates" },
  { code: "GB", name: "United Kingdom" },
  { code: "US", name: "United States" },
  { code: "UY", name: "Uruguay" },
  { code: "UZ", name: "Uzbekistan" },
  { code: "VU", name: "Vanuatu" },
  { code: "VA", name: "Vatican City" },
  { code: "VE", name: "Venezuela" },
  { code: "VN", name: "Vietnam" },
  { code: "YE", name: "Yemen" },
  { code: "ZM", name: "Zambia" },
  { code: "ZW", name: "Zimbabwe" },
];

// Comprehensive list of world languages
const LANGUAGES = [
  { code: "en", name: "English" },
  { code: "zh", name: "Chinese" },
  { code: "es", name: "Spanish" },
  { code: "hi", name: "Hindi" },
  { code: "ar", name: "Arabic" },
  { code: "bn", name: "Bengali" },
  { code: "pt", name: "Portuguese" },
  { code: "ru", name: "Russian" },
  { code: "ja", name: "Japanese" },
  { code: "pa", name: "Punjabi" },
  { code: "de", name: "German" },
  { code: "jv", name: "Javanese" },
  { code: "ko", name: "Korean" },
  { code: "fr", name: "French" },
  { code: "te", name: "Telugu" },
  { code: "mr", name: "Marathi" },
  { code: "tr", name: "Turkish" },
  { code: "ta", name: "Tamil" },
  { code: "vi", name: "Vietnamese" },
  { code: "ur", name: "Urdu" },
  { code: "it", name: "Italian" },
  { code: "th", name: "Thai" },
  { code: "gu", name: "Gujarati" },
  { code: "pl", name: "Polish" },
  { code: "uk", name: "Ukrainian" },
  { code: "ml", name: "Malayalam" },
  { code: "kn", name: "Kannada" },
  { code: "or", name: "Odia" },
  { code: "my", name: "Burmese" },
  { code: "fa", name: "Persian" },
  { code: "nl", name: "Dutch" },
  { code: "sw", name: "Swahili" },
  { code: "ro", name: "Romanian" },
  { code: "hu", name: "Hungarian" },
  { code: "cs", name: "Czech" },
  { code: "el", name: "Greek" },
  { code: "sv", name: "Swedish" },
  { code: "he", name: "Hebrew" },
  { code: "da", name: "Danish" },
  { code: "fi", name: "Finnish" },
  { code: "no", name: "Norwegian" },
  { code: "sk", name: "Slovak" },
  { code: "bg", name: "Bulgarian" },
  { code: "hr", name: "Croatian" },
  { code: "lt", name: "Lithuanian" },
  { code: "sl", name: "Slovenian" },
  { code: "lv", name: "Latvian" },
  { code: "et", name: "Estonian" },
  { code: "is", name: "Icelandic" },
  { code: "ga", name: "Irish" },
  { code: "mt", name: "Maltese" },
  { code: "sq", name: "Albanian" },
  { code: "mk", name: "Macedonian" },
  { code: "sr", name: "Serbian" },
  { code: "bs", name: "Bosnian" },
  { code: "ka", name: "Georgian" },
  { code: "hy", name: "Armenian" },
  { code: "az", name: "Azerbaijani" },
  { code: "kk", name: "Kazakh" },
  { code: "uz", name: "Uzbek" },
  { code: "mn", name: "Mongolian" },
  { code: "ne", name: "Nepali" },
  { code: "si", name: "Sinhala" },
  { code: "km", name: "Khmer" },
  { code: "lo", name: "Lao" },
  { code: "am", name: "Amharic" },
  { code: "ti", name: "Tigrinya" },
  { code: "so", name: "Somali" },
  { code: "zu", name: "Zulu" },
  { code: "xh", name: "Xhosa" },
  { code: "af", name: "Afrikaans" },
  { code: "yo", name: "Yoruba" },
  { code: "ig", name: "Igbo" },
  { code: "ha", name: "Hausa" },
  { code: "mg", name: "Malagasy" },
  { code: "ms", name: "Malay" },
  { code: "tl", name: "Tagalog" },
  { code: "id", name: "Indonesian" },
];

export function ProfileScreen({
  userId,
  onClose,
  onAccountDeleted,
}: ProfileScreenProps) {
  const { data: preferences, isLoading } = useGetUserPreferences(userId);
  const { data: countryCounts } = useGetUserCountsByCountry();
  const { data: languageCounts } = useGetUserCountsByLanguage();
  const updatePreferences = useUpdateUserPreferences();
  const deleteAccount = useDeleteMyAccount();

  const [nvcLevel, setNvcLevel] = useState<string>("never");
  const [language, setLanguage] = useState<string>("en");
  const [expressionDuration, setExpressionDuration] = useState<number>(120);
  const [country, setCountry] = useState<string>("");
  const [languages, setLanguages] = useState<string[]>(["en"]);
  const [preferredLanguage, setPreferredLanguage] = useState<string>("en");

  const [countryOpen, setCountryOpen] = useState(false);
  const [languagesOpen, setLanguagesOpen] = useState(false);

  // Populate form fields when preferences are loaded
  useEffect(() => {
    if (preferences) {
      setNvcLevel(preferences.nvcLevel);
      setLanguage(preferences.language);
      setExpressionDuration(Number(preferences.expressionDuration));
      setCountry(preferences.country);
      setLanguages(preferences.languages);
      setPreferredLanguage(preferences.preferredLanguage);
    }
  }, [preferences]);

  const handleSave = async () => {
    try {
      await updatePreferences.mutateAsync({
        userId,
        nvcLevel,
        language,
        expressionDuration: BigInt(expressionDuration),
        country,
        languages,
        preferredLanguage,
      });
      onClose();
    } catch (error) {
      console.error("Failed to save preferences:", error);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      await deleteAccount.mutateAsync();
      // Clear localStorage userId so the app returns to WelcomeScreen
      localStorage.removeItem("userId");
      onAccountDeleted();
    } catch (error) {
      console.error("Failed to delete account:", error);
    }
  };

  const getCountryUserCount = (countryCode: string): number => {
    if (!countryCounts) return 0;
    const found = countryCounts.find(([code]) => code === countryCode);
    return found ? Number(found[1]) : 0;
  };

  const getLanguageUserCount = (languageCode: string): number => {
    if (!languageCounts) return 0;
    const found = languageCounts.find((stat) => stat.language === languageCode);
    return found ? Number(found.count) : 0;
  };

  const toggleLanguage = (languageCode: string) => {
    setLanguages((prev) => {
      if (prev.includes(languageCode)) {
        const newLanguages = prev.filter((l) => l !== languageCode);
        // If removing the preferred language, reset it
        if (preferredLanguage === languageCode) {
          setPreferredLanguage(newLanguages[0] || "");
        }
        return newLanguages;
      }
      return [...prev, languageCode];
    });
  };

  return (
    <div className="fixed inset-0 bg-background z-50 overflow-y-auto">
      <div className="min-h-screen p-4 md:p-8">
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <Button
              onClick={onClose}
              variant="ghost"
              size="icon"
              className="rounded-full"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-2xl font-bold">Profile Settings</h1>
            <Button
              onClick={onClose}
              variant="ghost"
              size="icon"
              className="rounded-full"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Content */}
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <p className="text-muted-foreground">Loading preferences...</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Anonymous ID Card */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Anonymous ID</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="bg-muted p-3 rounded-md">
                    <code className="text-sm font-mono break-all">
                      {userId}
                    </code>
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">
                    This is your unique identifier for this device.
                  </p>
                </CardContent>
              </Card>

              {/* Country Selector */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Country</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <Label htmlFor="country">Where are you based?</Label>
                    <p className="text-muted-foreground text-sm">
                      This helps us understand our community better.
                    </p>
                    <Popover open={countryOpen} onOpenChange={setCountryOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          id="country"
                          variant="outline"
                          aria-expanded={countryOpen}
                          aria-haspopup="listbox"
                          className="w-full justify-between"
                        >
                          {country
                            ? COUNTRIES.find((c) => c.code === country)?.name
                            : "Select country..."}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-full p-0" align="start">
                        <Command>
                          <CommandInput placeholder="Search country..." />
                          <CommandEmpty>No country found.</CommandEmpty>
                          <CommandList>
                            <CommandGroup>
                              <ScrollArea className="h-[300px]">
                                {COUNTRIES.map((c) => {
                                  const userCount = getCountryUserCount(c.code);
                                  return (
                                    <CommandItem
                                      key={c.code}
                                      value={c.name}
                                      onSelect={() => {
                                        setCountry(c.code);
                                        setCountryOpen(false);
                                      }}
                                    >
                                      <Check
                                        className={`mr-2 h-4 w-4 ${
                                          country === c.code
                                            ? "opacity-100"
                                            : "opacity-0"
                                        }`}
                                      />
                                      <span className="flex-1">{c.name}</span>
                                      {userCount > 0 && (
                                        <Badge
                                          variant="secondary"
                                          className="ml-2"
                                        >
                                          {userCount}
                                        </Badge>
                                      )}
                                    </CommandItem>
                                  );
                                })}
                              </ScrollArea>
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>
                </CardContent>
              </Card>

              {/* Languages Selector */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Languages</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <Label>Which languages do you speak?</Label>
                    <Popover
                      open={languagesOpen}
                      onOpenChange={setLanguagesOpen}
                    >
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          aria-expanded={languagesOpen}
                          aria-haspopup="listbox"
                          className="w-full justify-between"
                        >
                          {languages.length > 0
                            ? `${languages.length} language${languages.length > 1 ? "s" : ""} selected`
                            : "Select languages..."}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-full p-0" align="start">
                        <Command>
                          <CommandInput placeholder="Search language..." />
                          <CommandEmpty>No language found.</CommandEmpty>
                          <CommandList>
                            <CommandGroup>
                              <ScrollArea className="h-[300px]">
                                {LANGUAGES.map((lang) => {
                                  const userCount = getLanguageUserCount(
                                    lang.code,
                                  );
                                  return (
                                    <CommandItem
                                      key={lang.code}
                                      value={lang.name}
                                      onSelect={() => toggleLanguage(lang.code)}
                                    >
                                      <Check
                                        className={`mr-2 h-4 w-4 ${
                                          languages.includes(lang.code)
                                            ? "opacity-100"
                                            : "opacity-0"
                                        }`}
                                      />
                                      <span className="flex-1">
                                        {lang.name}
                                      </span>
                                      {userCount > 0 && (
                                        <Badge
                                          variant="secondary"
                                          className="ml-2"
                                        >
                                          {userCount}
                                        </Badge>
                                      )}
                                    </CommandItem>
                                  );
                                })}
                              </ScrollArea>
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>

                    {/* Selected languages display */}
                    {languages.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-2">
                        {languages.map((code) => {
                          const lang = LANGUAGES.find((l) => l.code === code);
                          return (
                            <Badge
                              key={code}
                              variant="secondary"
                              className="cursor-pointer"
                              onClick={() => toggleLanguage(code)}
                            >
                              {lang?.name || code} ×
                            </Badge>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Preferred Language (only shown when multiple languages selected) */}
              {languages.length > 1 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">
                      Preferred Language
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <Label htmlFor="preferredLanguage">
                        Which language do you prefer for expressions?
                      </Label>
                      <Select
                        value={preferredLanguage}
                        onValueChange={setPreferredLanguage}
                      >
                        <SelectTrigger id="preferredLanguage">
                          <SelectValue placeholder="Select preferred language" />
                        </SelectTrigger>
                        <SelectContent>
                          {languages.map((code) => {
                            const lang = LANGUAGES.find((l) => l.code === code);
                            return (
                              <SelectItem key={code} value={code}>
                                {lang?.name || code}
                              </SelectItem>
                            );
                          })}
                        </SelectContent>
                      </Select>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* NVC Experience Level */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">NVC Experience</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <Label htmlFor="nvcLevel">
                      What is your experience with Nonviolent Communication?
                    </Label>
                    <Select value={nvcLevel} onValueChange={setNvcLevel}>
                      <SelectTrigger id="nvcLevel">
                        <SelectValue placeholder="Select experience level" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="never">Never heard of it</SelectItem>
                        <SelectItem value="beginner">Beginner</SelectItem>
                        <SelectItem value="intermediate">
                          Intermediate
                        </SelectItem>
                        <SelectItem value="advanced">Advanced</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>

              {/* Expression Duration */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Recording Duration</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <Label htmlFor="expressionDuration">
                      Maximum recording duration
                    </Label>
                    <Select
                      value={String(expressionDuration)}
                      onValueChange={(v) => setExpressionDuration(Number(v))}
                    >
                      <SelectTrigger id="expressionDuration">
                        <SelectValue placeholder="Select duration" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="60">1 minute</SelectItem>
                        <SelectItem value="120">2 minutes</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>

              {/* Save Button */}
              <Button
                onClick={handleSave}
                disabled={updatePreferences.isPending}
                className="w-full"
                size="lg"
              >
                {updatePreferences.isPending ? "Saving..." : "Save Settings"}
              </Button>

              {/* Danger Zone */}
              <Card className="border-destructive/50">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2 text-destructive">
                    <AlertTriangle className="h-5 w-5" />
                    Danger Zone
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-muted-foreground">
                    Permanently delete your account and all associated data —
                    expressions, notifications, and preferences. This action
                    cannot be undone.
                  </p>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="destructive"
                        className="w-full gap-2"
                        disabled={deleteAccount.isPending}
                      >
                        <Trash2 className="h-4 w-4" />
                        {deleteAccount.isPending
                          ? "Deleting account..."
                          : "Delete My Account"}
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>
                          Delete your account?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                          This will permanently delete all your expressions,
                          notifications, and preferences. Your anonymous ID will
                          be unlinked from your identity. This action cannot be
                          undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={handleDeleteAccount}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          Yes, delete everything
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
