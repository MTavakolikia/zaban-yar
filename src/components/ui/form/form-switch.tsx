"use client"

import * as React from "react"
import { Controller, type Control, type FieldValues, type FieldPath } from "react-hook-form"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

export interface FormSwitchProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> {
  name: TName
  control: Control<TFieldValues>
  label?: string
  description?: string
  disabled?: boolean
  className?: string
}

function FormSwitch<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({ name, control, label, description, disabled, className }: FormSwitchProps<TFieldValues, TName>) {
  return (
    <Controller<TFieldValues, TName>
      name={name}
      control={control}
      render={({ field }) => (
        <div className={cn("flex items-center justify-between gap-4", className)}>
          <div className="grid gap-1">
            {label && (
              <label
                htmlFor={name}
                className="text-sm font-medium text-foreground cursor-pointer"
              >
                {label}
              </label>
            )}
            {description && (
              <p className="text-sm text-muted-foreground">{description}</p>
            )}
          </div>
          <Switch
            id={name}
            checked={field.value ?? false}
            onCheckedChange={field.onChange}
            disabled={disabled}
          />
        </div>
      )}
    />
  )
}

export { FormSwitch }
