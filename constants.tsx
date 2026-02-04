
import { Question } from './types';

export const QUESTIONS: Question[] = [
  {
    id: 1,
    text: "When is my birthday?",
    options: [
      "22 Ashoj 2052, 9:56 AM",
      "12 Ashoj 2052, 10:15 AM",
      "22 Ashoj 2051, 9:56 AM",
      "22 Kartik 2052, 9:56 AM"
    ],
    correctAnswer: "22 Ashoj 2052, 9:56 AM"
  },
  {
    id: 2,
    text: "When did we start dating?",
    options: [
      "December 15, 2023",
      "December 20, 2023",
      "January 2, 2024",
      "November 20, 2023"
    ],
    correctAnswer: "December 20, 2023"
  },
  {
    id: 3,
    text: "What was the very first gift I gave you?",
    options: [
      "A Necklace",
      "Love Letters",
      "A Rose",
      "Chocolate Box"
    ],
    correctAnswer: "A Rose"
  },
  {
    id: 4,
    text: "What was the first gift YOU got for me?",
    options: [
      "A Wallet",
      "A Keyring",
      "A Watch",
      "A T-shirt"
    ],
    correctAnswer: "A Keyring"
  },
  {
    id: 5,
    text: "On the day we officially dated, we went out from office... where did we go?",
    options: [
      "Unity",
      "Sundown",
      "PEPE",
      "The Lounge"
    ],
    correctAnswer: "PEPE"
  }
];

export const POSITIVE_FEEDBACKS = [
  "Awwwww. u got it right, u love me so much!",
  "Omg, you remember! You truly adore me!",
  "Yay! Correct! We are meant to be!",
  "Perfect answer! My heart just skipped a beat."
];

export const NEGATIVE_FEEDBACKS = [
  "Oh no... u don't love me anymore? 🥺",
  "How could you forget? *crying noises*",
  "Maybe I'm just a stranger to you now... 💔",
  "My heart is breaking... you really don't know me? 😭"
];
