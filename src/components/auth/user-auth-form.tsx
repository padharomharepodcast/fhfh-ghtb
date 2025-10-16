'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { Github, Chrome } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { signUpUser, signInUser, findOrCreateUser } from '@/lib/database';
import { useRouter } from 'next/navigation';

const formSchema = z.object({
  email: z.string().email({ message: 'Please enter a valid email.' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters.' }),
});

type UserFormProps = {
  isSignUp?: boolean;
};

export function UserAuthForm({ isSignUp = false }: UserFormProps) {
  const { toast } = useToast();
  const router = useRouter();
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    const { email, password } = values;

    try {
      let result;
      if (isSignUp) {
        result = await signUpUser(email, password, email.split('@')[0]);
        if (result.user) {
          toast({
            title: "Account Created Successfully! 📧",
            description: "Please check your email and click the verification link to activate your account.",
          });
          // Don't redirect immediately - wait for email verification
          // router.push('/');
        } else {
          throw new Error(result.error || "Failed to create account");
        }
      } else {
        result = await signInUser(email, password);
        if (result.user) {
          toast({
            title: "Logged In Successfully! 🎉",
            description: "Welcome back to PodDB Community!",
          });
          // The auth state change will handle user creation/lookup automatically
          router.push('/');
        } else {
          throw new Error(result.error || "Failed to sign in");
        }
      }
    } catch (error: any) {
      console.error(error);
      let description = "An unexpected error occurred. Please try again.";
      
      // Handle specific Firebase Auth errors
      if (error.message) {
        if (error.message.includes('email-already-in-use')) {
          description = "This email is already in use. Please use a different email or log in.";
        } else if (error.message.includes('user-not-found') || error.message.includes('wrong-password') || error.message.includes('invalid-credential')) {
          description = "Invalid email or password. Please try again.";
        } else if (error.message.includes('weak-password')) {
          description = "The password is too weak. Please use at least 6 characters.";
        } else if (error.message.includes('configuration-not-found') || error.message.includes('operation-not-allowed')) {
          description = "Authentication is not enabled in your Firebase project. Please enable Email/Password sign-in in the Firebase console.";
        } else {
          description = error.message;
        }
      }
      
      toast({
        variant: "destructive",
        title: "Authentication Error",
        description: description,
      });
    }
  };

  const handleSocialAuth = () => {
     toast({
        variant: "destructive",
        title: "Feature Not Implemented",
        description: "Social login is not yet available.",
    })
  }

  return (
    <div className={cn('grid gap-6')}>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input placeholder="name@example.com" {...field} disabled={form.formState.isSubmitting} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Password</FormLabel>
                <FormControl>
                  <Input type="password" placeholder="••••••••" {...field} disabled={form.formState.isSubmitting} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? 'Processing...' : (isSignUp ? 'Create account' : 'Sign In')}
          </Button>
        </form>
      </Form>
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-card px-2 text-muted-foreground">Or continue with</span>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Button variant="outline" onClick={handleSocialAuth}>
          <Github className="mr-2 h-4 w-4" />
          GitHub
        </Button>
        <Button variant="outline" onClick={handleSocialAuth}>
          <Chrome className="mr-2 h-4 w-4" />
          Google
        </Button>
      </div>
    </div>
  );
}
