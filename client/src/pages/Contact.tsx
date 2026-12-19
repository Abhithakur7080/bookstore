import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Clock,
  Loader2,
  Mail,
  MapPin,
  Phone,
  SendHorizontal,
} from "lucide-react";
import toast from "react-hot-toast";
import { useSendContactMessageMutation } from "@/services/contact.service";
import { z } from "zod";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name"),
  email: z.string().email("Please enter a valid email address"),
  subject: z.string().optional(),
  message: z
    .string()
    .trim()
    .min(10, "Message must be at least 10 characters"),
});
type ContactFormData = z.infer<typeof contactSchema>;

const ContactPage = () => {
  const form = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: "",
      email: "",
      subject: "",
      message: "",
    },
  });

  const [sendContactMessage, { isLoading }] = useSendContactMessageMutation();

  const onSubmit = async (values: ContactFormData) => {
    try {
      await sendContactMessage(values).unwrap();
      toast.success("Message received! Our team will respond within 24 hours.");
      form.reset();
    } catch {
      toast.error("Failed to send message. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-brand-paper pt-24 sm:pt-28 pb-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Heading */}
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-amber">
            Customer Support
          </p>
          <h1 className="font-serif-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-brand-navy">
            How can we help you?
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Questions about an order, bulk institutional purchases, or book
            recommendations? Send us a message and a real team member will get
            back to you promptly.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Form Card */}
          <div className="lg:col-span-7 bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-xs">
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium text-slate-700">
                          Full Name
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Aarav Sharma"
                            className="h-10"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium text-slate-700">
                          Email Address
                        </FormLabel>
                        <FormControl>
                          <Input
                            type="email"
                            placeholder="aarav@example.com"
                            className="h-10"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="subject"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium text-slate-700">
                        Subject <span className="text-slate-400 font-normal">(optional)</span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g., Order inquiry or book request"
                          className="h-10"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="message"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium text-slate-700">
                        Message
                      </FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Tell us how we can assist you..."
                          rows={5}
                          className="resize-none"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  size="lg"
                  disabled={isLoading}
                  className="bg-brand-navy hover:bg-brand-navy-light text-white h-11 px-6 cursor-pointer"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Sending message...
                    </>
                  ) : (
                    <>
                      Send Message
                      <SendHorizontal className="w-4 h-4" />
                    </>
                  )}
                </Button>
              </form>
            </Form>
          </div>

          {/* Info Column */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs space-y-5">
              <h2 className="text-base font-semibold text-slate-900">
                Contact Information
              </h2>

              <div className="space-y-4 text-sm">
                <a
                  href="tel:+919876543210"
                  className="flex items-start gap-3.5 group"
                >
                  <span className="w-9 h-9 rounded-lg bg-slate-100 text-brand-navy flex items-center justify-center shrink-0 group-hover:bg-brand-navy group-hover:text-white transition-colors">
                    <Phone className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="font-semibold text-slate-900">Phone</p>
                    <p className="text-slate-600">+91 98765 43210</p>
                  </div>
                </a>

                <a
                  href="mailto:support@bookstore.in"
                  className="flex items-start gap-3.5 group"
                >
                  <span className="w-9 h-9 rounded-lg bg-slate-100 text-brand-navy flex items-center justify-center shrink-0 group-hover:bg-brand-navy group-hover:text-white transition-colors">
                    <Mail className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="font-semibold text-slate-900">Email</p>
                    <p className="text-slate-600">support@bookstore.in</p>
                  </div>
                </a>

                <div className="flex items-start gap-3.5">
                  <span className="w-9 h-9 rounded-lg bg-slate-100 text-brand-navy flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="font-semibold text-slate-900">Headquarters</p>
                    <p className="text-slate-600">
                      Book Store HQ, New Delhi, India
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <span className="w-9 h-9 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="font-semibold text-slate-900">Support Hours</p>
                    <p className="text-slate-600">
                      Mon – Fri, 9:00 AM – 6:00 PM IST
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-brand-navy text-white rounded-2xl p-6 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                Typical Response Time
              </p>
              <p className="font-serif-display text-2xl font-semibold">
                Under 24 hours
              </p>
              <p className="text-xs text-slate-300 leading-relaxed">
                For urgent delivery issues, please include your order reference
                number in the subject line.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;
