"use client"

import * as React from "react"
import { Controller, type Control, type FieldValues, type FieldPath } from "react-hook-form"
import { Checkbox } from "@/components/ui/checkbox"
import { cn } from "@/lib/utils"

export interface FormCheckboxProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> {
  name: TName
  control: Control<TFieldValues>
  label?: string
  error?: string
  disabled?: boolean
  className?: string
}

function FormCheckbox<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({ name, control, label, error: errorProp, disabled, className }: FormCheckboxProps<TFieldValues, TName>) {
  return (
    <Controller<TFieldValues, TName>
      name={name}
      control={control}
      render={({ field, fieldState }) => {
        const errorMessage = errorProp ?? fieldState.error?.message

        return (
          <div className={cn("grid gap-1.5", className)}>
            <div className="flex items-start gap-3">
              <Checkbox
                id={name}
                checked={field.value ?? false}
                onCheckedChange={field.onChange}
                disabled={disabled}
                aria-invalid={!!errorMessage}
                className="mt-0.5"
              />
              {label && (
                <label
                  htmlFor={name}
                  className="text-sm font-medium leading-none text-foreground cursor-pointer select-none"
                >
                  {label}
                </label>
              )}
            </div>
            {errorMessage && (
              <p className="text-destructive text-sm ps-7">{errorMessage}</p>
            )}
          </div>
        )
      }}
    />
  )
}

export { FormCheckbox }
