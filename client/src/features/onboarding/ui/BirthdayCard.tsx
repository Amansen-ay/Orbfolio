import {
  ArrowLeft,
  ArrowRight,
} from "lucide-react";
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { api } from '@/shared/api/axiosInstance';
import { useAuth } from '@/features/auth/model/AuthContext';
import { useState } from 'react';
import { DatePicker } from '@/shared/ui/DatePicker';

const OLDEST_BIRTHDAY = new Date(1900, 0, 1);
const DEFAULT_MONTH = new Date(2000, 0, 1);


export function BirthdayCard() {
  const [dateOfBirth, setDateOfBirth] = useState<Date | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const { token } = useAuth();

  // Users must be at least 13, so later dates are disabled in the calendar.
  const now = new Date();
  const youngestBirthday = new Date(now.getFullYear() - 13, now.getMonth(), now.getDate());

  async function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    if (!dateOfBirth) {
      setError("Please select your date of birth or skip for now.");
      return;
    }
    if (dateOfBirth && dateOfBirth > new Date()) {
      setError("Please select valid date of birth")
      return
    }
    const today = new Date();

    const minimumDate = new Date(
      today.getFullYear() - 13,
      today.getMonth(),
      today.getDate()
    );

    if (dateOfBirth > minimumDate) {
      setError("You must be at least 13 years old.");
      return;
    }
    try {
      setIsLoading(true);
      // Send the calendar date as UTC midnight so the stored day doesn't shift with the user's timezone.
      await api.patch('/users/me', {
        dateOfBirth: new Date(Date.UTC(
          dateOfBirth.getFullYear(),
          dateOfBirth.getMonth(),
          dateOfBirth.getDate()
        ))
      }, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      navigate('/onboarding/finished');
    }
    catch (error) {
      if (axios.isAxiosError(error)) {
        console.log("STATUS:", error.response?.status);
        console.log("BACKEND DATA:", error.response?.data);
        setError(
          error.response?.data?.message ??
          "Failed to save date of birth."
        );
      } else {
        console.error(error);
        setError("Something went wrong.");
      }
    } finally {
      setIsLoading(false);
    }
  }
  const navigate = useNavigate();
  return (
    <div className="w-full max-w-xl">
      {/* Step */}

      <p className="text-lg font-semibold text-orange-500">
        Step 7 of 7
      </p>

      {/* Progress */}

      <div className="mt-4 flex gap-2">
        <div className="h-1.5 w-14 rounded-full bg-orange-500" />
        <div className="h-1.5 w-14 rounded-full bg-orange-500" />
        <div className="h-1.5 w-14 rounded-full bg-orange-500" />
        <div className="h-1.5 w-14 rounded-full bg-orange-500" />
        <div className="h-1.5 w-14 rounded-full bg-orange-500" />
        <div className="h-1.5 w-14 rounded-full bg-orange-500" />
        <div className="h-1.5 w-14 rounded-full bg-orange-500" />
      </div>

      {/* Heading */}

      <h1 className="mt-6 text-5xl font-black leading-[1.05] text-slate-900">
        What's your{" "}
        <span className="text-orange-500">
          date of birth?
        </span>
      </h1>

      {/* Subtitle */}

      <p className="mt-3 text-lg leading-relaxed text-slate-500">
        This is optional and won't be shown publicly.
      </p>

      {/* Date Input */}

      <DatePicker
        className="mt-8"
        label="Date of Birth"
        placeholder="Select your birthday"
        value={dateOfBirth}
        onChange={(date) => {
          setDateOfBirth(date);
          setError("");
        }}
        minDate={OLDEST_BIRTHDAY}
        maxDate={youngestBirthday}
        defaultMonth={DEFAULT_MONTH}
        error={error || undefined}
      />

      {/* Buttons */}

      <div className="mt-10 flex items-center justify-between">
        {/* Back */}

        <button
          type="button"
          className="
            flex
            h-14
            items-center
            gap-2
            rounded-2xl
            border
            border-slate-200
            px-8
            font-semibold
            text-slate-700
            transition-all
            duration-300
            hover:-translate-y-0.5
            hover:bg-slate-50
          "
          onClick={() => navigate('/onboarding/location')}
        >
          <ArrowLeft size={18} />
          Back
        </button>

        {/* Right Buttons */}

        <form onSubmit={handleSubmit} className="flex gap-4">
          <button
            type="button"
            className="
              h-14
              rounded-2xl
              border
              border-slate-200
              px-8
              font-semibold
              text-slate-700
              transition-all
              duration-300
              hover:-translate-y-0.5
              hover:bg-slate-50
            "
            onClick={() => navigate('/onboarding/finished')}
          >
            Skip for now
          </button>

          <button
            type="submit"
            disabled={isLoading}
            className="
              flex
              h-14
              items-center
              gap-2
              rounded-2xl
              bg-orange-500
              px-10
              font-semibold
              text-white
              transition-all
              duration-300
              hover:-translate-y-0.5
              hover:bg-orange-600
            "

          >
            {isLoading ? "Finishing..." : "Finish Setup"}

            <ArrowRight size={18} />
          </button>
        </form>
      </div>
    </div>
  );
}