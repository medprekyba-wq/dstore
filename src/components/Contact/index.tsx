"use client";

import Loader from "@/components/Common/Loader";
import { InputGroup } from "@/components/ui/input";
import cn from "@/utils/cn";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";

type Input = {
  firstName: string;
  lastName: string;
  subject: string;
  email: string;
  message: string;
  website: string;
};

const Contact = () => {
  const { register, control, formState, handleSubmit, reset } =
    useForm<Input>({
      defaultValues: {
        firstName: "",
        lastName: "",
        subject: "",
        email: "",
        message: "",
        website: "",
      },
    });

  const [isLoading, setIsLoading] = useState(false);

  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");

  const router = useRouter();

  const onSubmit = async (data: Input) => {
    setIsLoading(true);
    setStatus("loading");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        setStatus("success");
        reset();

        router.push("/mail-success");
      } else {
        setStatus("error");
      }
    } catch (error) {
      console.error("Contact form error:", error);
      setStatus("error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <section className="bg-white py-8 md:py-12">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-8">
          <header className="mb-8 border-b border-[#e5e7eb] pb-5">
            <h1 className="mb-2 text-3xl font-semibold text-dark">Contact Us</h1>
            <p className="text-base text-dark">Contact us for product enquiries, order assistance and technical support.</p>
          </header>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <aside className="min-w-0 space-y-4 lg:col-span-4">
              <h2 className="text-lg font-semibold text-dark">Company Information</h2>
              <div className="space-y-1 text-sm">
                <p className="text-sm font-medium text-dark">DiagnoStore</p>
                <p className="text-sm">Operated by MB MED Prekyba</p>
              </div>
              <div className="border-t border-[#e5e7eb] pt-4">
                <h3 className="mb-1 text-sm font-medium text-dark">Registered Address</h3>
                <address className="text-sm not-italic">
                  H. Manto str. 3<br />
                  LT-92128 Klaipėda<br />
                  Lithuania, European Union
                </address>
              </div>
              <dl className="space-y-3 border-t border-[#e5e7eb] pt-4 text-sm">
                <div><dt className="font-medium text-dark">Company Registration Number</dt><dd>305641447</dd></div>
                <div><dt className="font-medium text-dark">VAT Number</dt><dd>LT100016491413</dd></div>
                <div><dt className="font-medium text-dark">EUDAMED Importer SRN</dt><dd>LT-IM-000062061</dd></div>
              </dl>
              <div className="border-t border-[#e5e7eb] pt-4">
                <h3 className="mb-1 text-sm font-medium text-dark">Customer Support</h3>
                <a className="break-all text-sm text-blue hover:underline" href="mailto:orders@diagnostore.com">orders@diagnostore.com</a>
              </div>
            </aside>
            <div className="min-w-0 lg:col-span-8 lg:border-l lg:border-[#e5e7eb] lg:pl-8">
              <h2 className="mb-5 text-xl font-semibold text-dark">Send us a message</h2>
              <form onSubmit={handleSubmit(onSubmit)}>

                {/* Honeypot - hidden from real users */}
                <div
                  aria-hidden="true"
                  style={{
                    position: "absolute",
                    left: "-9999px",
                    width: "1px",
                    height: "1px",
                    overflow: "hidden",
                  }}
                >
                  <label htmlFor="website">
                    Website
                  </label>

                  <input
                    {...register("website")}
                    id="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                  />
                </div>

                {/* First Name / Last Name */}
                <div className="flex flex-col gap-4 mb-4 lg:flex-row">

                  <Controller
                    control={control}
                    name="firstName"
                    rules={{
                      required: "First Name is required",
                      maxLength: {
                        value: 100,
                        message: "First Name is too long",
                      },
                    }}
                    render={({ field, fieldState }) => (
                      <div className="w-full">
                        <InputGroup
                          label="First Name"
                          placeholder="John"
                          error={!!fieldState.error}
                          errorMessage={fieldState.error?.message}
                          name={field.name}
                          value={field.value}
                          onChange={field.onChange}
                          required
                        />
                      </div>
                    )}
                  />

                  <Controller
                    control={control}
                    name="lastName"
                    rules={{
                      required: "Last Name is required",
                      maxLength: {
                        value: 100,
                        message: "Last Name is too long",
                      },
                    }}
                    render={({ field, fieldState }) => (
                      <div className="w-full">
                        <InputGroup
                          label="Last Name"
                          placeholder="Doe"
                          error={!!fieldState.error}
                          errorMessage={fieldState.error?.message}
                          name={field.name}
                          value={field.value}
                          onChange={field.onChange}
                          required
                        />
                      </div>
                    )}
                  />

                </div>

                {/* Subject / Email */}
                <div className="flex flex-col gap-4 mb-4 lg:flex-row">

                  <Controller
                    control={control}
                    name="subject"
                    rules={{
                      required: "Subject is required",
                      maxLength: {
                        value: 200,
                        message: "Subject is too long",
                      },
                    }}
                    render={({ field, fieldState }) => (
                      <div className="w-full">
                        <InputGroup
                          label="Subject"
                          placeholder="Type your subject"
                          error={!!fieldState.error}
                          errorMessage={fieldState.error?.message}
                          name={field.name}
                          value={field.value}
                          onChange={field.onChange}
                          required
                        />
                      </div>
                    )}
                  />

                  <Controller
                    control={control}
                    name="email"
                    rules={{
                      required: "Email is required",
                      maxLength: {
                        value: 254,
                        message: "Email address is too long",
                      },
                      pattern: {
                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                        message: "Please enter a valid email address",
                      },
                    }}
                    render={({ field, fieldState }) => (
                      <div className="w-full">
                        <InputGroup
                          type="email"
                          label="Email"
                          placeholder="Enter your email"
                          error={!!fieldState.error}
                          errorMessage={fieldState.error?.message}
                          name={field.name}
                          value={field.value}
                          onChange={field.onChange}
                          required
                        />
                      </div>
                    )}
                  />

                </div>

                {/* Message */}
                <div className="mb-5">
                  <label
                    htmlFor="message"
                    className="block mb-1.5 text-sm text-gray-6"
                  >
                    Message
                  </label>

                  <textarea
                    {...register("message", {
                      required: "Message is required",
                      maxLength: {
                        value: 5000,
                        message:
                          "Message cannot exceed 5000 characters",
                      },
                    })}
                    id="message"
                    rows={5}
                    maxLength={5000}
                    placeholder="Type your message"
                    className={cn(
                      "rounded-lg border placeholder:text-sm text-sm placeholder:font-normal focus:outline-0 placeholder:text-dark-5 w-full py-2.5 px-4 duration-200 focus:ring-0",
                      {
                        "border-red focus:border-red":
                          !!formState.errors.message,
                        "border-gray-3 focus:border-blue":
                          !formState.errors.message,
                      }
                    )}
                  />

                  {formState.errors.message && (
                    <p className="mt-1 text-sm text-red">
                      {formState.errors.message.message}
                    </p>
                  )}
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  className={cn(
                    "inline-flex items-center gap-2 font-normal text-white bg-blue py-3 px-7 rounded-lg text-sm ease-out duration-200 hover:bg-blue-dark",
                    {
                      "opacity-80 pointer-events-none": isLoading,
                    }
                  )}
                  disabled={isLoading}
                >
                  {isLoading ? "Sending..." : "Send Message"}

                  {isLoading && <Loader />}
                </button>

                {/* Status Messages */}
                {status === "success" && (
                  <div className="text-base text-green mt-3">
                    Message sent successfully!
                  </div>
                )}

                {status === "error" && (
                  <div className="text-base text-red mt-3">
                    Message sending failed. Please try again.
                  </div>
                )}

              </form>
            </div>

          </div>

        </div>
      </section>
    </>
  );
};

export default Contact;