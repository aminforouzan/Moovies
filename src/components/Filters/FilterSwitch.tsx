import { useId } from "react";
import type { FilterSwitchUI } from "@/lib/types";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  useDraftFilters,
  useDraftFiltersDispatch,
} from "@/components/contexts/DraftFiltersContext";

export function FilterSwitch({ filter }: { filter: FilterSwitchUI }) {
  const id = useId();
  const filters = useDraftFilters();
  const dispatch = useDraftFiltersDispatch();

  return (
    <div>
      <Label
        htmlFor={id}
        className="flex cursor-pointer items-center justify-between py-3 text-base"
      >
        <span>{filter.title}</span>
        <Switch
          id={id}
          checked={filters[filter.key_in_filters]}
          onCheckedChange={(checked) =>
            dispatch({
              type: "SET_SWITCH",
              key: filter.key_in_filters,
              payload: checked,
            })
          }
        />
      </Label>
    </div>
  );
}
