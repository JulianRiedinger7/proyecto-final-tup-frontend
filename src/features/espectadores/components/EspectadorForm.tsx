import { useId, useState, type ChangeEvent, type FormEvent } from "react";

export type EspectadorFormValues = {
  nombre: string;
  apellido: string;
  email: string;
  dni: string;
  telefono: string;
  isActive: boolean;
};

export type EspectadorFormProps = {
  initialValues: EspectadorFormValues;
  submitLabel: string;
  showEmail?: boolean;
  showIsActive?: boolean;
  onSave: (values: EspectadorFormValues) => Promise<string | null> | string | null;
  onCancel?: () => void;
};

const inputClassName =
  "rounded-lg bg-surface-container-high px-4 py-2 text-white outline-none transition-colors focus:ring-2 focus:ring-primary/40";

export function EspectadorForm({
  initialValues,
  submitLabel,
  showEmail = false,
  showIsActive = false,
  onSave,
  onCancel,
}: EspectadorFormProps) {
  const formId = useId();
  const [values, setValues] = useState<EspectadorFormValues>(initialValues);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function updateField(field: keyof EspectadorFormValues, value: string | boolean) {
    setValues((prev) => ({ ...prev, [field]: value }));
    setError(null);
  }

  function validate(): string | null {
    if (!values.nombre.trim() || !values.apellido.trim()) return "Completá nombre y apellido";
    if (!/^\d{7,8}$/.test(values.dni.trim())) return "El DNI debe tener 7 u 8 dígitos";
    if (!/^\+?\d[\d\s]{6,14}$/.test(values.telefono.trim())) return "Teléfono inválido";
    if (showEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      return "Correo electrónico inválido";
    }
    return null;
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    const mensaje = validate();
    if (mensaje) {
      setError(mensaje);
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const result = await onSave({
        ...values,
        nombre: values.nombre.trim(),
        apellido: values.apellido.trim(),
        email: values.email.trim(),
        dni: values.dni.trim(),
        telefono: values.telefono.trim(),
      });
      if (result) setError(result);
    } catch (saveError) {
      console.error("Error al guardar espectador:", saveError);
      setError("No se pudo guardar el espectador.");
    } finally {
      setSubmitting(false);
    }
  }

  function textField(
    field: "nombre" | "apellido" | "email" | "dni" | "telefono",
    label: string,
    props: { type?: string; inputMode?: "numeric" | "tel" } = {},
  ) {
    const id = `${formId}-${field}`;
    return (
      <div className="flex flex-col gap-1" key={field}>
        <label htmlFor={id} className="text-sm text-on-surface-variant">
          {label}
        </label>
        <input
          id={id}
          required
          value={values[field]}
          disabled={submitting}
          onChange={(event: ChangeEvent<HTMLInputElement>) =>
            updateField(field, event.target.value)
          }
          className={inputClassName}
          {...props}
        />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      {textField("nombre", "Nombre")}
      {textField("apellido", "Apellido")}
      {showEmail && textField("email", "Correo electrónico", { type: "email" })}
      {textField("dni", "DNI", { inputMode: "numeric" })}
      {textField("telefono", "Teléfono", { type: "tel", inputMode: "tel" })}

      {showIsActive && (
        <label className="flex items-center gap-2 text-sm text-on-surface-variant">
          <input
            type="checkbox"
            checked={values.isActive}
            disabled={submitting}
            onChange={(event) => updateField("isActive", event.target.checked)}
            className="size-4 accent-[var(--color-primary-container)]"
          />
          Activo
        </label>
      )}

      {error && (
        <p className="text-sm text-red-400" role="alert">
          {error}
        </p>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="rounded-full bg-primary-container px-5 py-2 font-semibold text-surface disabled:opacity-50"
        >
          {submitting ? "Guardando..." : submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="rounded-full px-5 py-2 font-semibold text-on-surface-variant disabled:opacity-50"
          >
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}
