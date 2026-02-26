import IntlTelInput from "intl-tel-input/react";
// @ts-ignore
import "intl-tel-input/styles";

interface PhoneInputProps {
  value: string;
  onChange: (value: string) => void;
  onValidityChange?: (valid: boolean) => void;
  hasError?: boolean;
}

export default function PhoneInput({ value, onChange, onValidityChange, hasError }: PhoneInputProps) {
  return (
    <div className={`phone-input-wrapper ${hasError ? "phone-input-error" : ""}`}>
      <IntlTelInput
        onChangeNumber={onChange}
        onChangeValidity={(valid) => onValidityChange?.(valid)}
        initOptions={{
          initialCountry: "auto",
          geoIpLookup: (callback) => {
            fetch("https://ipapi.co/json/")
              .then((res) => res.json())
              .then((data) => callback(data.country_code))
              .catch(() => callback("in"));
          },
          loadUtils: () => import("intl-tel-input/utils"),
          separateDialCode: true,
          formatOnDisplay: true,
          nationalMode: false,
          countrySearch: true,
          dropdownContainer: document.body,
          useFullscreenPopup: false,
        }}
        inputProps={{
          name: "phone",
          placeholder: "Phone number",
          className: "w-full h-full bg-transparent text-sm text-foreground focus:outline-none",
        }}
      />
    </div>
  );
}
