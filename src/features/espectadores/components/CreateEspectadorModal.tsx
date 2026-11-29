import { Modal } from "@/components/ui/Modal";
import { createEspectador, type Espectador } from "@/services/espectadores";
import { useState, type ChangeEvent, type FormEvent } from "react";

type CreateEspectadorModalProps = {
  onClose: () => void;
  onCreated: (espectador: Espectador) => void;
};

type FieldName = "nombre" | "apellido" | "email" | "dni" | "telefono";
type FieldErrors = Partial<Record<FieldName, string>>;

type FormValues = Record<FieldName, string> & { isActive: boolean };

const INITIAL_VALUES: FormValues = {
  nombre: "",
  apellido: "",
  email: "",
  dni: "",
  telefono: "",
  isActive: true,
};

const inputClassName =
  "mt-1.5 w-full rounded-md border border-white/15 bg-surface-container-high px-3 py-2.5 text-sm text-white outline-none focus:border-primary disabled:cursor-not-allowed disabled:opacity-60";

export function CreateEspectadorModal({ onClose, onCreated }: CreateEspectadorModalProps) {
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function updateField(field: FieldName, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    setError(null);
  }

  function validateForm(): boolean {
    const errors: FieldErrors = {};

    if (!values.nombre.trim()) errors.nombre = "Ingresá el nombre.";
    if (!values.apellido.trim()) errors.apellido = "Ingresá el apellido.";
    if (!values.email.trim()) {
      errors.email = "Ingresá el correo electrónico.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      errors.email = "El correo electrónico no es válido.";
    }
    if (!values.dni.trim()) {
      errors.dni = "Ingresá el DNI.";
    } else if (!/^\d{7,8}$/.test(values.dni.trim())) {
      errors.dni = "El DNI debe tener 7 u 8 dígitos.";
    }
    if (!values.telefono.trim()) {
      errors.telefono = "Ingresá el teléfono.";
    } else if (!/^\+?\d[\d\s]{6,14}$/.test(values.telefono.trim())) {
      errors.telefono = "El teléfono no es válido.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (submitting || !validateForm()) return;

    setSubmitting(true);
    setError(null);

    try {
      const response = await createEspectador({
        nombre: values.nombre.trim(),
        apellido: values.apellido.trim(),
        email: values.email.trim(),
        dni: values.dni.trim(),
        telefono: values.telefono.trim(),
        createdAt: new Date(),
        isActive: values.isActive,
      });

      if (response.code >= 400 || !response.data) {
        setError(response.msg || "No se pudo crear el espectador.");
        return;
      }

      onCreated(response.data);
      onClose();
    } catch (submitError) {
      console.error("Error al crear espectador:", submitError);
      setError("No se pudo crear el espectador.");
    } finally {
      setSubmitting(false);
    }
  }

  function fieldProps(field: FieldName) {
    return {
      id: field,
      value: values[field],
      disabled: submitting,
      onChange: (event: ChangeEvent<HTMLInputElement>) => updateField(field, event.target.value),
      className: `${inputClassName} ${fieldErrors[field] ? "border-red-400/70" : ""}`,
    };
  }

  return (
    <Modal
      isOpen
      onClose={onClose}
      title="Nuevo espectador"
      description="Ingresá los datos del nuevo espectador."
      disableClose={submitting}
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {error && (
          <p
            className="rounded-lg border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-200"
            role="alert"
          >
            {error}
          </p>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <label htmlFor="nombre" className="text-xs text-on-surface-variant">
            Nombre
            <input {...fieldProps("nombre")} required />
            {fieldErrors.nombre && (
              <span className="mt-1.5 block text-xs text-red-300">{fieldErrors.nombre}</span>
            )}
          </label>

          <label htmlFor="apellido" className="text-xs text-on-surface-variant">
            Apellido
            <input {...fieldProps("apellido")} required />
            {fieldErrors.apellido && (
              <span className="mt-1.5 block text-xs text-red-300">{fieldErrors.apellido}</span>
            )}
          </label>

          <label htmlFor="email" className="text-xs text-on-surface-variant sm:col-span-2">
            Correo electrónico
            <input {...fieldProps("email")} type="email" required />
            {fieldErrors.email && (
              <span className="mt-1.5 block text-xs text-red-300">{fieldErrors.email}</span>
            )}
          </label>

          <label htmlFor="dni" className="text-xs text-on-surface-variant">
            DNI
            <input {...fieldProps("dni")} inputMode="numeric" required />
            {fieldErrors.dni && (
              <span className="mt-1.5 block text-xs text-red-300">{fieldErrors.dni}</span>
            )}
          </label>

          <label htmlFor="telefono" className="text-xs text-on-surface-variant">
            Teléfono
            <input {...fieldProps("telefono")} type="tel" required />
            {fieldErrors.telefono && (
              <span className="mt-1.5 block text-xs text-red-300">{fieldErrors.telefono}</span>
            )}
          </label>
        </div>

        <label className="flex items-center gap-2 text-sm text-on-surface-variant">
          <input
            type="checkbox"
            checked={values.isActive}
            disabled={submitting}
            onChange={(event) => {
              setValues((prev) => ({ ...prev, isActive: event.target.checked }));
              setError(null);
            }}
            className="size-4 accent-[var(--color-primary-container)]"
          />
          Activo
        </label>

        <div className="mt-2 flex justify-end gap-2 border-t border-white/10 pt-4">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-md border border-white/20 px-4 py-2 text-sm text-white hover:bg-white/5 disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-md bg-primary-container px-4 py-2 text-sm font-semibold text-surface hover:opacity-90 disabled:opacity-50"
          >
            {submitting ? "Creando..." : "Crear espectador"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
