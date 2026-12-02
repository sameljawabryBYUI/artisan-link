'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import ImageUploader from './ImageUploader';
import InputField from './InputField';
import TextArea from './TextArea';

type ProductFormValues = {
  title: string;
  description: string;
  category: string;
  country: string;
  price: string;
  whatsapp: string;
  email: string;
};

type ProductFormProps = { mode: 'create' } | { mode: 'edit'; productId: string };

type ApiFailure = {
  message: string;
  fields: Record<string, string>;
};

type ProductFormResponse = Omit<ProductFormValues, 'price' | 'whatsapp' | 'email'> & {
  price: number;
  whatsapp?: string;
  email?: string;
};

const EMPTY_VALUES: ProductFormValues = {
  title: '',
  description: '',
  category: '',
  country: '',
  price: '',
  whatsapp: '',
  email: '',
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const WHATSAPP_PATTERN = /^\+?[1-9]\d{6,14}$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isProductResponse(value: unknown): value is ProductFormResponse {
  return (
    isRecord(value) &&
    typeof value.title === 'string' &&
    typeof value.description === 'string' &&
    typeof value.category === 'string' &&
    typeof value.country === 'string' &&
    typeof value.price === 'number' &&
    Number.isFinite(value.price) &&
    value.price >= 0 &&
    (value.whatsapp === undefined || typeof value.whatsapp === 'string') &&
    (value.email === undefined || typeof value.email === 'string')
  );
}

async function readApiFailure(response: Response): Promise<ApiFailure> {
  try {
    const body: unknown = await response.json();
    if (!isRecord(body)) {
      return { message: `Request failed (${response.status}). Please try again.`, fields: {} };
    }

    const fields: Record<string, string> = {};
    if (isRecord(body.fields)) {
      for (const [field, message] of Object.entries(body.fields)) {
        if (typeof message === 'string') fields[field] = message;
      }
    }

    return {
      message:
        typeof body.error === 'string'
          ? body.error
          : `Request failed (${response.status}). Please try again.`,
      fields,
    };
  } catch {
    return { message: `Request failed (${response.status}). Please try again.`, fields: {} };
  }
}

function validate(values: ProductFormValues): Record<string, string> {
  const errors: Record<string, string> = {};

  for (const field of ['title', 'description', 'category', 'country'] as const) {
    if (!values[field].trim()) errors[field] = 'This field is required.';
  }

  const price = Number(values.price);
  if (!values.price.trim() || !Number.isFinite(price) || price < 0) {
    errors.price = 'Enter a price that is 0 or more.';
  }

  const email = values.email.trim();
  const whatsapp = values.whatsapp.replace(/[\s()-]/g, '');
  if (!email && !whatsapp) {
    errors.contact = 'Provide a WhatsApp number, an email address, or both.';
  }
  if (email && !EMAIL_PATTERN.test(email)) {
    errors.email = 'Enter a valid email address.';
  }
  if (whatsapp && !WHATSAPP_PATTERN.test(whatsapp)) {
    errors.whatsapp = 'Enter a valid WhatsApp number in international format.';
  }

  return errors;
}

export default function ProductForm(props: ProductFormProps) {
  const { mode } = props;
  const productId = props.mode === 'edit' ? props.productId : undefined;
  const router = useRouter();
  const [values, setValues] = useState<ProductFormValues>(EMPTY_VALUES);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(mode === 'edit');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (mode !== 'edit' || !productId) return;

    const id = productId;
    const controller = new AbortController();
    async function loadProduct() {
      try {
        const response = await fetch(`/api/products/${encodeURIComponent(id)}`, {
          cache: 'no-store',
          signal: controller.signal,
        });
        if (!response.ok) {
          const failure = await readApiFailure(response);
          throw new Error(failure.message);
        }

        const body: unknown = await response.json();
        if (!isProductResponse(body)) {
          throw new Error('The product details response was invalid. Please try again.');
        }

        setValues({
          title: body.title,
          description: body.description,
          category: body.category,
          country: body.country,
          price: String(body.price),
          whatsapp: body.whatsapp ?? '',
          email: body.email ?? '',
        });
      } catch (error) {
        if (!controller.signal.aborted) {
          setLoadError(
            error instanceof Error
              ? error.message
              : 'Unable to load this product. Please try again.'
          );
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    void loadProduct();
    return () => controller.abort();
  }, [mode, productId]);

  function updateValue(field: keyof ProductFormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => {
      const next = { ...current };
      delete next[field];
      delete next.contact;
      return next;
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    const errors = validate(values);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setFormError('Please correct the highlighted fields and try again.');
      return;
    }

    setIsSubmitting(true);
    const payload = {
      title: values.title.trim(),
      description: values.description.trim(),
      category: values.category.trim(),
      country: values.country.trim(),
      price: Number(values.price),
      whatsapp: values.whatsapp.replace(/[\s()-]/g, ''),
      email: values.email.trim().toLowerCase(),
    };

    try {
      const response = await fetch(
        mode === 'create'
          ? '/api/products'
          : `/api/products/${encodeURIComponent(productId ?? '')}`,
        {
          method: mode === 'create' ? 'POST' : 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        const failure = await readApiFailure(response);
        setFormError(failure.message);
        setFieldErrors(failure.fields);
        return;
      }

      router.push('/dashboard/products');
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : 'Unable to save this product. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) {
    return (
      <p
        className="rounded-xl border border-[#d9dde4] bg-white px-5 py-8 text-sm text-[#586274]"
        role="status"
      >
        Loading product details…
      </p>
    );
  }

  if (mode === 'edit' && loadError) {
    return (
      <section className="rounded-xl border border-[#d9dde4] bg-white px-5 py-8">
        <h1 className="font-display text-xl font-semibold text-[#1b2433]">
          We couldn&apos;t load this product
        </h1>
        <p className="mt-2 text-sm text-[#a23b32]" role="alert">
          {loadError}
        </p>
        <Link
          href="/dashboard/products"
          className="mt-4 inline-flex text-sm font-semibold text-[#24427a] underline underline-offset-2"
        >
          Back to my products
        </Link>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-3xl">
      <div className="mb-6">
        <Link
          href="/dashboard/products"
          className="text-sm font-semibold text-[#24427a] underline underline-offset-2"
        >
          Back to my products
        </Link>
        <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-[#1b2433]">
          {mode === 'create' ? 'Create a product' : 'Edit product'}
        </h1>
        <p className="mt-2 text-sm leading-6 text-[#586274]">
          {mode === 'create'
            ? 'Share the details of a handmade piece with your shoppers.'
            : 'Update your product details and contact information.'}
        </p>
      </div>

      {formError && (
        <p
          className="mb-5 rounded-lg border border-[#a23b32]/30 bg-white px-4 py-3 text-sm text-[#a23b32]"
          role="alert"
        >
          {formError}
        </p>
      )}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-5 rounded-xl border border-[#d9dde4] bg-white p-5 sm:p-7"
      >
        <InputField
          id="product-title"
          name="title"
          label="Product name"
          value={values.title}
          onChange={(event) => updateValue('title', event.currentTarget.value)}
          required
          error={fieldErrors.title}
        />
        <TextArea
          id="product-description"
          name="description"
          label="Description"
          value={values.description}
          onChange={(event) => updateValue('description', event.currentTarget.value)}
          required
          error={fieldErrors.description}
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <InputField
            id="product-category"
            name="category"
            label="Category"
            value={values.category}
            onChange={(event) => updateValue('category', event.currentTarget.value)}
            required
            error={fieldErrors.category}
          />
          <InputField
            id="product-country"
            name="country"
            label="Country of origin"
            value={values.country}
            onChange={(event) => updateValue('country', event.currentTarget.value)}
            required
            error={fieldErrors.country}
          />
        </div>
        <InputField
          id="product-price"
          name="price"
          label="Price (USD)"
          type="number"
          min={0}
          step={0.01}
          value={values.price}
          onChange={(event) => updateValue('price', event.currentTarget.value)}
          required
          error={fieldErrors.price}
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <InputField
            id="product-email"
            name="email"
            label="Contact email"
            type="email"
            value={values.email}
            onChange={(event) => updateValue('email', event.currentTarget.value)}
            error={fieldErrors.email}
          />
          <InputField
            id="product-whatsapp"
            name="whatsapp"
            label="WhatsApp number"
            type="tel"
            value={values.whatsapp}
            onChange={(event) => updateValue('whatsapp', event.currentTarget.value)}
            error={fieldErrors.whatsapp}
            hint="Use international format, for example +15551234567."
          />
        </div>
        {fieldErrors.contact && (
          <p className="-mt-3 text-sm text-[#a23b32]" role="alert">
            {fieldErrors.contact}
          </p>
        )}
        <ImageUploader />
        <div className="flex flex-col-reverse gap-3 border-t border-[#d9dde4] pt-5 sm:flex-row sm:justify-end">
          <Link
            href="/dashboard/products"
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-[#d9dde4] px-4 text-sm font-semibold text-[#1b2433] hover:bg-[#f6f6f3]"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#24427a] px-4 text-sm font-semibold text-white hover:bg-[#1a3360] disabled:cursor-wait disabled:opacity-60 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#e3a62f]"
          >
            {isSubmitting ? 'Saving…' : mode === 'create' ? 'Create product' : 'Save changes'}
          </button>
        </div>
      </form>
    </section>
  );
}
