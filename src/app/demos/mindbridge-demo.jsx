'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, HeartHandshake, MessageCircle, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';

const topics = [
  {
    id: 'exams',
    label: 'Exam stress',
    prompt: 'I’m worried about an upcoming exam.',
    response: 'It can feel easier to start once the work is smaller. Pick one topic and spend ten minutes on two practice questions. Write down one thing you understand and one thing to ask your teacher about.',
  },
  {
    id: 'overwhelmed',
    label: 'Feeling overwhelmed',
    prompt: 'I have too many things to do today.',
    response: 'Try writing down what’s on your mind. Circle one thing that needs attention today and choose a first step you can finish in ten minutes. Give yourself a short break before choosing what comes next.',
  },
  {
    id: 'grounding',
    label: 'A grounding exercise',
    prompt: 'Can we do a short grounding exercise?',
    response: 'If it feels comfortable, rest your feet on the floor. Notice three things you can see, two sounds you can hear, and one texture you can feel. Take your time with each one.',
  },
  {
    id: 'support',
    label: 'Talk to someone',
    prompt: 'How do I ask someone for support?',
    response: 'You could start with a trusted adult, teacher, or school counselor. Here’s a way to ask: “I’ve been having a difficult time and I’d like to talk. Could we find a quiet moment today?”',
  },
];

export default function MindBridgeDemo() {
  const [messages, setMessages] = useState([]);
  const chat = useRef(null);

  useEffect(() => {
    if (messages.length && chat.current) chat.current.scrollTop = chat.current.scrollHeight;
  }, [messages.length]);

  function chooseTopic(topic) {
    setMessages((current) => [...current, topic]);
  }

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(16rem,21rem)]">
      <section aria-labelledby="mindbridge-chat-title" className="min-w-0 overflow-hidden rounded-3xl border border-stone-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-teal-100 p-2.5 text-teal-900">
              <MessageCircle className="size-5" aria-hidden="true" />
            </div>
            <div>
              <h2 id="mindbridge-chat-title" className="font-semibold text-stone-950">Wellbeing chat</h2>
              <p className="text-sm text-stone-600">Scripted demo</p>
            </div>
          </div>
          <Button type="button" variant="outline" size="sm" disabled={!messages.length} onClick={() => setMessages([])}>
            <RotateCcw className="size-4" aria-hidden="true" /> Reset chat
          </Button>
        </div>

        <div ref={chat} role="log" aria-label="Conversation" tabIndex={0} className="max-h-96 min-h-48 space-y-4 overflow-y-auto bg-teal-50/30 px-5 py-5 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-teal-700 sm:px-6">
          <div className="max-w-lg rounded-2xl rounded-tl-sm border border-teal-100 bg-white px-4 py-3">
            <p className="text-xs font-semibold text-teal-900">MindBridge</p>
            <p className="mt-1 text-sm leading-relaxed text-stone-800">Hi. Choose a topic below to try a short conversation.</p>
          </div>
          {messages.map((topic, index) => (
            <div key={index} className="space-y-3">
              <div className="ml-auto w-fit max-w-[90%] rounded-2xl rounded-tr-sm bg-teal-900 px-4 py-3 text-white">
                <p className="text-xs font-semibold text-teal-100">You</p>
                <p className="mt-1 text-sm leading-relaxed">{topic.prompt}</p>
              </div>
              <div className="max-w-lg rounded-2xl rounded-tl-sm border border-teal-100 bg-white px-4 py-3">
                <p className="text-xs font-semibold text-teal-900">MindBridge</p>
                <p className="mt-1 text-sm leading-relaxed text-stone-800">{topic.response}</p>
              </div>
            </div>
          ))}
        </div>

        <fieldset className="border-t border-stone-200 px-5 pb-5 sm:px-6">
          <legend className="bg-white px-1 text-sm font-semibold text-stone-950">Choose a prompt</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {topics.map((topic) => (
              <Button type="button" variant="outline" key={topic.id} onClick={() => chooseTopic(topic)}>
                {topic.label} <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Button>
            ))}
          </div>
        </fieldset>
      </section>

      <aside className="rounded-3xl border border-teal-200 bg-teal-50 p-5 sm:p-6" aria-labelledby="mindbridge-support-title">
        <HeartHandshake className="size-6 text-teal-900" aria-hidden="true" />
        <h2 id="mindbridge-support-title" className="mt-3 text-lg font-semibold text-teal-950">Support in real life</h2>
        <p className="mt-2 text-sm leading-relaxed text-teal-950">If something is weighing on you, a trusted adult or a school counselor can help you decide what to do next.</p>
        <p className="mt-4 border-t border-teal-200 pt-4 text-sm leading-relaxed text-teal-950">This demo uses prepared responses and keeps the conversation in this tab until you reset or leave the page.</p>
      </aside>
    </div>
  );
}
