"use client";

import { useState } from "react";
import FormField from "./FormField";
import UploadButton from "./UploadButton";

export default function ImageField({ defaultValue = "", ...props }) {
  const [value, setValue] = useState(defaultValue);

  return (
    <div className="space-y-2">
      <FormField {...props} type="url" value={value} onChange={(e) => setValue(e.target.value)} />
      <UploadButton onUpload={setValue} />
    </div>
  );
}