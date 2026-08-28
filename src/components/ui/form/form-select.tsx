"use client"

import * as React from "react"
import { Controller, type Control, type FieldValues, type FieldPath } from "react-hook-form"
import { cn } from "@/lib/utils"

export interface FormSelectOption {
  value: string
  label: string
}

export interface FormSelectProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "name"> {
  name: TName
  control: Control<TFieldValues>
  label?: string
  placeholder?: string
  options: FormSelectOption[]
  error?: string
  disabled?: boolean
}

function FormSelect<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({ name, control, label, placeholder, options, error: errorProp, disabled, className, ...rest }: FormSelectProps<TFieldValues, TName>) {
  return (
    <Controller<TFieldValues, TName>
      name={name}
      control={control}
      render={({ field, fieldState }) => {
        const errorMessage = errorProp ?? fieldState.error?.message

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
            <div className="relative">
              <select
                id={name}
                disabled={disabled}
                aria-invalid={!!errorMessage}
                value={field.value ?? ""}
                onChange={field.onChange}
                onBlur={field.onBlur}
                ref={field.ref}
                className={cn(
                  "flex h-[52px] w-full appearance-none rounded-2xl border border-border/30 bg-background",
                  "ps-4 pe-10 text-sm text-foreground shadow-xs",
                  "transition-all duration-200 outline-none",
                  "disabled:cursor-not-allowed disabled:opacity-50",
                  "focus-visible:border-primary/40 focus-visible:ring-primary/15 focus-visible:ring-[3px]",
                  "hover:border-border/80",
                  "aria-invalid:border-destructive/60 aria-invalid:ring-destructive/15",
                  className,
                )}
                {...rest}
              >
                {placeholder && (
                  <option value="" disabled>
                    {placeholder}
                  </option>
                )}
                {options.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute inset-y-0 end-3 flex items-center text-muted-foreground">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </span>
            </div>
            {errorMessage && (
              <p className="text-destructive text-sm ps-1">{errorMessage}</p>
            )}
          </div>
        )
      }}
    />
  )
}

export { FormSelect }
