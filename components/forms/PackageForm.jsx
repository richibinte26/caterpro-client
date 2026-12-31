"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useFieldArray, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";
import { FOOD_CATEGORIES, packageSchema, toLines } from "@/lib/package-schema";
import FormField from "./FormField";
import UploadButton from "./UploadButton";

const emptyItem = { name: "", description: "", foodCategory: "Main Course", image: "" };
const selectClass = "h-9 w-full rounded-md border border-input bg-card px-3";

function ErrorText({ message }) {
  return message ? <p className="text-sm text-destructive">{message}</p> : null;
}

function Area({ label, error, ...props }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={props.name}>{label}</Label>
      <Textarea id={props.name} {...props} />
      <ErrorText message={error} />
    </div>
  );
}

export default function PackageForm({ pkg, categories, onSaved, onClose }) {
  const options = [...categories];
  if (pkg?.categoryId && !options.some((c) => c._id === pkg.categoryId._id)) options.push(pkg.categoryId);

  const { register, control, handleSubmit, setValue, getValues, formState: { errors, isSubmitting } } = useForm({    resolver: zodResolver(packageSchema),
    defaultValues: {
      name: pkg?.name ?? "",
      description: pkg?.description ?? "",
      categoryId: pkg?.categoryId?._id ?? "",
      imagesText: pkg?.images.join("\n") ?? "",
      pricePerPerson: pkg?.pricePerPerson ?? "",
      minGuests: pkg?.minGuests ?? "",
      additionalInfo: pkg?.additionalInfo ?? "",
      menuItems: pkg?.menuItems.map(({ name, description, foodCategory, image = "" }) => ({ name, description, foodCategory, image })) ?? [emptyItem],
    },
  });
  const { fields, append, remove } = useFieldArray({ control, name: "menuItems" });

  async function save({ imagesText, ...values }) {
    try {
      await api(pkg ? `/packages/${pkg._id}` : "/packages", {
        auth: true,
        method: pkg ? "PATCH" : "POST",
        body: { ...values, images: toLines(imagesText) },
      });
      toast.success("Package saved");
      onSaved();
    } catch (error) {
      toast.error(error.message);
    }
  }

  return (
    <form onSubmit={handleSubmit(save)} noValidate className="max-w-2xl space-y-4 rounded-xl border bg-card p-4">
      <FormField label="Package name" {...register("name")} error={errors.name?.message} />
      <Area label="Description" {...register("description")} error={errors.description?.message} />

      <div className="space-y-2">
        <Label htmlFor="categoryId">Catering category</Label>
        <select id="categoryId" className={selectClass} {...register("categoryId")}>
          <option value="">Choose one</option>
          {options.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
        <ErrorText message={errors.categoryId?.message} />
      </div>

      <Area label="Image URLs (one per line)"
       {...register("imagesText")} error={errors.imagesText?.message} />
       <UploadButton
  onUpload={(url) =>
    setValue(
      "imagesText",
      [...toLines(getValues("imagesText")), url].join("\n"),
      { shouldValidate: true }
    )
  }
/>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Price per person (BDT)" type="number" {...register("pricePerPerson")} error={errors.pricePerPerson?.message} />
        <FormField label="Minimum guests" type="number" {...register("minGuests")} error={errors.minGuests?.message} />
      </div>
      <Area label="Additional information" {...register("additionalInfo")} error={errors.additionalInfo?.message} />

      <h2 className="text-xl">Menu items</h2>
      <ErrorText message={errors.menuItems?.message ?? errors.menuItems?.root?.message} />

      {fields.map((field, index) => {
        const itemErrors = errors.menuItems?.[index];
        return (
          <fieldset key={field.id} className="space-y-3 rounded-lg border p-3">
            <legend className="px-1">Item {index + 1}</legend>
            <FormField label="Item name" {...register(`menuItems.${index}.name`)} error={itemErrors?.name?.message} />
            <FormField label="Short description" {...register(`menuItems.${index}.description`)} error={itemErrors?.description?.message} />
            <select aria-label="Food category" className={selectClass} {...register(`menuItems.${index}.foodCategory`)}>
              {FOOD_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
            <FormField label="Image URL (optional)" {...register(`menuItems.${index}.image`)} error={itemErrors?.image?.message} />
            <UploadButton onUpload={(url) => setValue(`menuItems.${index}.image`, url, { shouldValidate: true })} />
            <Button type="button" variant="ghost" onClick={() => remove(index)}>Remove item</Button>
          </fieldset>
        );
      })}

      <Button type="button" variant="secondary" onClick={() => append(emptyItem)}>Add menu item</Button>
      <div className="flex gap-3">
        <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Saving…" : "Save package"}</Button>
        <Button type="button" variant="ghost" onClick={onClose}>Close</Button>
      </div>
    </form>
  );
}