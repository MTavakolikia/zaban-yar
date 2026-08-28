"use client"

import * as React from "react"
import { Controller, type Control, type FieldValues, type FieldPath } from "react-hook-form"
import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"

export interface FormInputProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "name" | "type"> {
  name: TName
  control: Control<TFieldValues>
  label?: string
  type?: React.InputHTMLAttributes<HTMLInputElement>["type"]
  placeholder?: string
  dir?: "ltr" | "rtl"
  icon?: React.ReactNode
  error?: string
  disabled?: boolean
  autoComplete?: string
}

const FormInput = React.forwardRef<
  HTMLInputElement,
  FormInputProps
>(<TFieldValues extends FieldValues, TName extends FieldPath<TFieldValues>>(
  {
    name,
    control,
    label,
    type = "text",
    placeholder,
    dir,
    icon,
    error: errorProp,
    disabled,
    autoComplete,
    className,
    ...rest
  }: FormInputProps<TFieldValues, TName>,
  _ref: React.ForwardedRef<HTMLInputElement>,
) => {
  return (
    <Controller<TFieldValues, TName>
      name={name}
      control={control}
      render={({ field, fieldState }) => {
        const errorMessage = errorProp ?? fieldState.error?.message
        const hasValue = field.value !== undefined && field.value !== "" && field.value !== null
        const { ref: fieldRef, ...fieldProps } = field

        return (
          <div className={cn("group/fi grid gap-1.5", dir === "rtl" && "rtl")} dir={dir}>
            <div
              data-slot="form-input-wrapper"
              className={cn(
                "relative h-[52px] rounded-2xl border border-border/30 bg-background",
                "transition-all duration-200",
                "focus-within:border-primary/40 focus-within:ring-primary/15 focus-within:ring-[3px]",
                errorMessage && "border-destructive/60 ring-destructive/15 ring-[3px]",
                disabled && "pointer-events-none opacity-50",
                className,
              )}
              data-filled={hasValue ? true : undefined}
            >
              {icon && (
                <span className="absolute inset-y-0 start-4 flex items-center text-muted-foreground pointer-events-none z-10">
                  {icon}
                </span>
              )}

              <Input
                ref={fieldRef}
                type={type}
                id={name}
                disabled={disabled}
                autoComplete={autoComplete}
                placeholder={label ? " " : placeholder}
                aria-invalid={!!errorMessage}
                className={cn(
                  "h-full w-full rounded-2xl border-0 bg-transparent shadow-none",
                  "focus-visible:border-0 focus-visible:ring-0 focus-visible:ring-offset-0",
                  icon ? "ps-11" : "ps-4",
                  "pe-4 text-sm",
                )}
                {...fieldProps}
                {...rest}
              />

              {label && (
                <label
                  htmlFor={name}
                  className={cn(
                    "absolute top-1/2 -translate-y-1/2 text-sm text-muted-foreground pointer-events-none",
                    "transition-all duration-200 origin-[start]",
                    icon ? "start-11" : "start-4",
                    "group-focus-within/fi:top-3 group-focus-within/fi:-translate-y-0 group-focus-within/fi:text-xs",
                    "group-data-[filled]/fi:top-3 group-data-[filled]/fi:-translate-y-0 group-data-[filled]/fi:text-xs",
                  )}
                >
                  {label}
                </label>
              )}
            </div>

            {errorMessage && (
              <p className="text-destructive text-sm ps-1">{errorMessage}</p>
            )}
          </div>
        )
      }}
    />
  )
})

FormInput.displayName = "FormInput"

export { FormInput }
