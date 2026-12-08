import { ChevronDownIcon } from "lucide-react";

import {
  DatePicker,
  DatePickerContent,
  DatePickerTrigger,
  DatePickerValue,
} from "@/components/ui/date-picker";

export default function DatePickerDemo() {
  return (
    <DatePicker>
      <DatePickerTrigger className="w-53 justify-between font-normal">
        <DatePickerValue />
        <ChevronDownIcon data-icon="inline-end" className="text-muted-foreground" />
      </DatePickerTrigger>
      <DatePickerContent />
    </DatePicker>
  );
}
