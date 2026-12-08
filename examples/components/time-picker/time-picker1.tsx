import { Field as FieldPrimitive, FieldLabel as FieldLabelPrimitive } from "@ui-sdk/react/field";

import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { TimeInput } from "@/components/ui/time-picker";

export default function TimePickerBasic() {
  return (
    <FieldPrimitive render={<Field className="w-56" />}>
      <FieldLabelPrimitive render={<FieldLabel />}>Meeting time</FieldLabelPrimitive>
      <TimeInput hourCycle={12} defaultValue="09:30" />
      <FieldDescription>Type a time or use the arrow keys.</FieldDescription>
    </FieldPrimitive>
  );
}
