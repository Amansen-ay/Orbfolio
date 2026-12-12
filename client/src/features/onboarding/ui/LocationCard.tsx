import { useSyncPreview } from "../model/previewContext";
import {
  ArrowLeft,
  ArrowRight,
} from "lucide-react";
import { Country, State } from "country-state-city";
import { useNavigate } from 'react-router-dom';
import { useMemo, useState } from 'react';
import { Select } from '@/shared/ui/Select';
import { api } from '@/shared/api/axiosInstance';
import { useAuth } from '@/features/auth/model/AuthContext';
import axios from 'axios';


const countries = Country.getAllCountries();

export function LocationCard() {
  const [countryCode, setCountryCode] = useState("");
  const [stateCode, setStateCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const { token } = useAuth();
  const states = useMemo(
    () => (countryCode ? State.getStatesOfCountry(countryCode) : []),
    [countryCode]
  );

  const navigate = useNavigate();

  const countryOptions = useMemo(
    () =>
      countries.map((country) => ({
        value: country.isoCode,
        label: country.name,
      })),
    []
  );

  const stateOptions = useMemo(
    () => states.map((state) => ({ value: state.isoCode, label: state.name })),
    [states]
  );

  const previewCountry = countryCode ? Country.getCountryByCode(countryCode)?.name : undefined;
  const previewState = countryCode && stateCode ? State.getStateByCodeAndCountry(stateCode, countryCode)?.name : undefined;
  useSyncPreview("location", [previewState, previewCountry].filter(Boolean).join(", ") || undefined);

  async function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    if (!countryCode) {
      setError("Please select the country")
      return
    }
    if (!stateCode) {
      setError("Please select the state")
      return
    }
    const selectedCountry = Country.getCountryByCode(countryCode);

    const selectedState = State.getStateByCodeAndCountry(
      stateCode,
      countryCode
    );
    if (!selectedCountry || !selectedState) {
      setError("Invalid location selected");
      return;
    }

    try {
      setIsLoading(true);
      await api.patch('/users/me', {
        country: selectedCountry.name,
        state: selectedState.name,
      },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        })
      navigate('/onboarding/dateofbirth')
    }
    catch (error) {
      if (axios.isAxiosError(error)) {
        console.log("STATUS:", error.response?.status);
        console.log("BACKEND DATA:", error.response?.data);
        setError(
          error.response?.data?.message ??
          "Failed to save location."
        );
      } else {
        console.error(error);
        setError("Something went wrong.");
      }
    } finally {
      setIsLoading(false);
    }

  }
  return (
    <div className="w-full max-w-xl">
      {/* Step */}

      <p className="text-lg font-semibold text-orange-500">
        Step 6 of 7
      </p>

      {/* Progress */}

      <div className="mt-4 flex gap-2">
        <div className="h-1.5 w-14 rounded-full bg-orange-500" />
        <div className="h-1.5 w-14 rounded-full bg-orange-500" />
        <div className="h-1.5 w-14 rounded-full bg-orange-500" />
        <div className="h-1.5 w-14 rounded-full bg-orange-500" />
        <div className="h-1.5 w-14 rounded-full bg-orange-500" />
        <div className="h-1.5 w-14 rounded-full bg-orange-500" />
        <div className="h-1.5 w-14 rounded-full bg-slate-200" />
      </div>

      {/* Heading */}

      <h1 className="mt-6 text-5xl font-black leading-[1.05] text-slate-900">
        Where are you{" "}
        <span className="text-orange-500">
          located?
        </span>
      </h1>

      {/* Subtitle */}

      <p className="mt-3 text-lg leading-relaxed text-slate-500">
        This helps people know more about you.
      </p>

      {/* Country */}

      <Select
        className="mt-8"
        label="Country"
        placeholder="Select your country"
        searchPlaceholder="Search countries..."
        options={countryOptions}
        value={countryCode}
        onChange={(code) => {
          setCountryCode(code);
          setStateCode("");
          setError("");
        }}
        error={error === "Please select the country" ? error : undefined}
      />

      {/* State */}

      <Select
        className="mt-6"
        label="State"
        placeholder={countryCode ? "Select your state" : "Select a country first"}
        searchPlaceholder="Search states..."
        options={stateOptions}
        value={stateCode}
        onChange={(code) => {
          setStateCode(code);
          setError("");
        }}
        disabled={!countryCode}
        emptyMessage="No states found"
        error={error === "Please select the state" ? error : undefined}
      />

      {/* Buttons */}

      <form onSubmit={handleSubmit} className="mt-8 flex items-center justify-between">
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
          onClick={() => navigate('/onboarding/bio')}
        >
          <ArrowLeft size={18} />
          Back
        </button>

        <div className="flex gap-4">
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
            {isLoading ? "Setting up..." : "Next"}
            <ArrowRight size={18} />
          </button>
        </div>
      </form>
    </div>
  );
}