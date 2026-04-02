"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { AppShell } from "@/components/app-shell";
import { useApp } from "@/context/app-context";
import { getMyProfile, upsertProfile, uploadPhoto } from "@/services/dating-service";

const profileSchema = z.object({
  name: z.string().min(2, "Name is required"),
  bio: z.string().max(500, "Bio is too long").optional().or(z.literal("")),
  age: z.coerce.number().int().min(18, "Must be at least 18").max(120, "Invalid age"),
  gender: z.string().min(1, "Gender is required"),
  location: z.string().min(1, "Location is required"),
  interests: z
    .string()
    .optional()
    .transform((val) =>
      val
        ? val
            .split(",")
            .map((x) => x.trim())
            .filter(Boolean)
        : [],
    ),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export default function ProfilePage() {
  const { user, notify } = useApp();
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    mode: "onBlur",
    defaultValues: {
      name: "",
      bio: "",
      age: 18,
      gender: "",
      location: "",
      interests: "",
    },
  });

  useEffect(() => {
    if (!user) return;
    getMyProfile(user.id).then(({ data }) => {
      if (!data) return;
      setValue("name", data.name ?? "");
      setValue("bio", data.bio ?? "");
      setValue("age", data.age ?? 18);
      setValue("gender", data.gender ?? "");
      setValue(
        "location",
        data.location ?? "",
      );
      setValue(
        "interests",
        Array.isArray(data.interests) ? data.interests.join(", ") : "",
      );
    });
  }, [setValue, user]);

  async function onSave(values: ProfileFormValues) {
    if (!user) return;
    const interests = values.interests ?? [];
    const { error } = await upsertProfile({
      name: values.name,
      bio: values.bio ?? "",
      age: values.age,
      gender: values.gender,
      location: values.location,
      interests,
      user_id: user.id,
    });
    if (error) notify(error.message, "error");
    else notify("Profile saved");
  }

  async function onPhotoChange(file?: File) {
    if (!user || !file) return;
    const { error } = await uploadPhoto(user.id, file);
    if (error) notify(error.message, "error");
    else notify("Photo uploaded");
  }

  return (
    <AppShell>
      <h1 className="mb-4 text-xl font-semibold">Edit profile</h1>
      <form
        onSubmit={handleSubmit(onSave)}
        className="space-y-3 rounded-xl border p-4"
      >
        <div>
          <input
            className="w-full rounded border p-2"
            placeholder="Name"
            {...register("name")}
          />
          {errors.name && (
            <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>
          )}
        </div>
        <div>
          <textarea
            className="w-full rounded border p-2"
            placeholder="Bio"
            rows={3}
            {...register("bio")}
          />
          {errors.bio && (
            <p className="mt-1 text-xs text-red-500">{errors.bio.message}</p>
          )}
        </div>
        <div>
          <input
            className="w-full rounded border p-2"
            placeholder="Age"
            type="number"
            {...register("age")}
          />
          {errors.age && (
            <p className="mt-1 text-xs text-red-500">{errors.age.message}</p>
          )}
        </div>
        <div>
          <input
            className="w-full rounded border p-2"
            placeholder="Gender"
            {...register("gender")}
          />
          {errors.gender && (
            <p className="mt-1 text-xs text-red-500">{errors.gender.message}</p>
          )}
        </div>
        <div>
          <input
            className="w-full rounded border p-2"
            placeholder="Location"
            {...register("location")}
          />
          {errors.location && (
            <p className="mt-1 text-xs text-red-500">
              {errors.location.message}
            </p>
          )}
        </div>
        <div>
          <input
            className="w-full rounded border p-2"
            placeholder="Interests (comma-separated)"
            {...register("interests")}
          />
        </div>
        <label className="block text-sm">Upload photo</label>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => void onPhotoChange(e.target.files?.[0])}
        />
        <button
          disabled={isSubmitting}
          className="rounded bg-pink-600 px-4 py-2 text-white disabled:opacity-60"
        >
          {isSubmitting ? "Saving..." : "Save profile"}
        </button>
      </form>
    </AppShell>
  );
}
