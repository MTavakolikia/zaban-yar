"use client"

import * as React from "react"
import { Controller, type Control, type FieldValues, type FieldPath } from "react-hook-form"
import { cn } from "@/lib/utils"

export interface FormTextareaProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "name"> {
  name: TName
  control: Control<TFieldValues>
  label?: string
  placeholder?: string
  rows?: number
  error?: string
  disabled?: boolean
}

function FormTextarea<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({ name, control, label, placeholder, rows = 4, error: errorProp, disabled, className, ...rest }: FormTextareaProps<TFieldValues, TName>) {
  return (
    <Controller<TFieldValues, TName>
      name={name}
      control={control}
      render={({ field, fieldState }) => {
        const errorMessage = errorProp ?? fieldState.error?.message
        const { ref: fieldRef, ...fieldProps } = field

        return (
          <div className="grid gap-1.5">
            {label && (
              <label
                htmlFor={name}
                className="text-sm font-medium text-muted-foreground"
              >
                {label}
              </label>
            )}
            <textarea
              id={name}
              ref={fieldRef}
              disabled={disabled}
              rows={rows}
              placeholder={placeholder}
              aria-invalid={!!errorMessage}
              className={cn(
                "flex min-h-[120px] w-full resize-y rounded-2xl border border-border/30 bg-background ps-4 pe-4 py-3",
                "text-sm text-foreground shadow-xs",
                "transition-all duration-200 outline-none",
                "placeholder:text-muted-foreground/50",
                "disabled:cursor-not-allowed disabled:opacity-50",
                "focus-visible:border-primary/40 focus-visible:ring-primary/15 focus-visible:ring-[3px]",
                "hover:border-border/80",
                "aria-invalid:border-destructive/60 aria-invalid:ring-destructive/15",
                className,
              )}
              {...fieldProps}
              {...rest}
            />
            {errorMessage && (
              <p className="text-destructive text-sm ps-1">{errorMessage}</p>
            )}
          </div>
        )
      }}
    />
  )
}

export { FormTextarea }
