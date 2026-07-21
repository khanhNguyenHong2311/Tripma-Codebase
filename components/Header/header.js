"use client";
import Navbar from "./navbar";
import { useState } from "react";

import Authentication from "../Authentication/authenticate";
import React from "react";

export default function Header({ children }) {
  const [formpopup, setFormpopup] = useState(false);
  const [mode, setMode] = useState("");
  return (
    <>
      {formpopup && (
        <Authentication
          mode={mode}
          onClose={() => {
            setFormpopup(false);
          }}
        />
      )}
      <Navbar
        onOpen={() => {
          setFormpopup(true);
        }}
        setMode={setMode}
      />
      {children}
    </>
  );
}
