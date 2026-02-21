import { useState } from "react";
import { Instagram, Twitter, Linkedin, Star, Calendar, Clock, MessageSquare, Send } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

const TIME_SLOTS = [
  "6:00 AM", "7:00 AM", "8:00 AM", "9:00 AM", "10:00 AM",
  "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM",
];

function StarRating({ rating, onRate, interactive = false }: { rating: number; onRate?: (r: number) => void; interactive?: boolean }) {
  return (
    <div className="flex gap-1" data-testid="star-rating">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`h-5 w-5 ${star <= rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"} ${interactive ? "cursor-pointer hover:text-yellow-400" : ""}`}
          onClick={() => interactive && onRate?.(star)}
          data-testid={`star-${star}`}
        />
      ))}
    </div>
  );
}

function BookingForm({ trainerId, onClose }: { trainerId: number; onClose: () => void }) {
  const [date, setDate] = useState("");
  const [time, setTime] = useState(TIME_SLOTS[0]);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const bookMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/session-bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ trainerId, date, time }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Booking failed");
      }
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Session Booked!", description: `Your training session has been scheduled for ${date} at ${time}.` });
      queryClient.invalidateQueries({ queryKey: ["session-bookings"] });
      onClose();
    },
    onError: (err: Error) => {
      toast({ title: "Booking Failed", description: err.message, variant: "destructive" });
    },
  });

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      className="overflow-hidden"
    >
      <div className="p-4 border-t border-gray-200 bg-gray-50 space-y-3" data-testid={`booking-form-${trainerId}`}>
        <div className="flex items-center gap-2 text-sm font-bold text-gray-900">
          <Calendar className="h-4 w-4 text-primary" />
          Book a Session
        </div>
        <div className="space-y-2">
          <Input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            min={new Date().toISOString().split("T")[0]}
            className="bg-white"
            data-testid={`input-date-${trainerId}`}
          />
          <select
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="w-full h-10 px-3 rounded-md border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary"
            data-testid={`select-time-${trainerId}`}
          >
            {TIME_SLOTS.map((slot) => (
              <option key={slot} value={slot}>{slot}</option>
            ))}
          </select>
        </div>
        <div className="flex gap-2">
          <Button
            size="sm"
            className="flex-1 font-bold tracking-wider rounded-lg"
            onClick={() => bookMutation.mutate()}
            disabled={!date || bookMutation.isPending}
            data-testid={`button-submit-booking-${trainerId}`}
          >
            {bookMutation.isPending ? "Booking..." : "Confirm Booking"}
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="rounded-lg"
            onClick={onClose}
            data-testid={`button-cancel-booking-${trainerId}`}
          >
            Cancel
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

function FeedbackForm({ trainerId, onClose }: { trainerId: number; onClose: () => void }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const feedbackMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ trainerId, rating, comment }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Feedback failed");
      }
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Feedback Submitted!", description: "Thank you for your feedback." });
      queryClient.invalidateQueries({ queryKey: ["trainer-feedback", trainerId] });
      onClose();
    },
    onError: (err: Error) => {
      toast({ title: "Submission Failed", description: err.message, variant: "destructive" });
    },
  });

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      className="overflow-hidden"
    >
      <div className="p-6 bg-white rounded-xl border border-gray-200 shadow-sm space-y-4" data-testid={`feedback-form-${trainerId}`}>
        <div className="flex items-center gap-2 text-sm font-bold text-gray-900">
          <MessageSquare className="h-4 w-4 text-primary" />
          Leave Feedback
        </div>
        <div>
          <p className="text-sm text-gray-500 mb-2">Rating</p>
          <StarRating rating={rating} onRate={setRating} interactive />
        </div>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Share your experience..."
          className="w-full min-h-[80px] p-3 rounded-md border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary resize-none"
          data-testid={`textarea-feedback-${trainerId}`}
        />
        <div className="flex gap-2">
          <Button
            size="sm"
            className="flex-1 font-bold tracking-wider rounded-lg"
            onClick={() => feedbackMutation.mutate()}
            disabled={rating === 0 || feedbackMutation.isPending}
            data-testid={`button-submit-feedback-${trainerId}`}
          >
            <Send className="h-4 w-4 mr-1" />
            {feedbackMutation.isPending ? "Submitting..." : "Submit Feedback"}
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="rounded-lg"
            onClick={onClose}
            data-testid={`button-cancel-feedback-${trainerId}`}
          >
            Cancel
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

function TrainerFeedbackSection({ trainerId, trainerName }: { trainerId: number; trainerName: string }) {
  const [showFeedbackForm, setShowFeedbackForm] = useState(false);

  const { data: feedback } = useQuery({
    queryKey: ["trainer-feedback", trainerId],
    queryFn: () => fetch(`/api/trainers/${trainerId}/feedback`, { credentials: "include" }).then(r => r.json()),
  });

  const avgRating = feedback?.length
    ? (feedback.reduce((sum: number, f: any) => sum + f.rating, 0) / feedback.length).toFixed(1)
    : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="bg-white rounded-xl border border-gray-200 shadow-sm p-6"
      data-testid={`feedback-section-${trainerId}`}
    >
      <div className="flex items-center justify-between mb-4">
        <div>
          <h4 className="text-lg font-heading font-bold text-gray-900">{trainerName}</h4>
          {avgRating && (
            <div className="flex items-center gap-2 mt-1">
              <StarRating rating={Math.round(parseFloat(avgRating))} />
              <span className="text-sm text-gray-500 font-medium">{avgRating} / 5</span>
              <span className="text-sm text-gray-400">({feedback.length} {feedback.length === 1 ? "review" : "reviews"})</span>
            </div>
          )}
          {!avgRating && <p className="text-sm text-gray-400 mt-1">No reviews yet</p>}
        </div>
        <Button
          size="sm"
          variant="outline"
          className="rounded-lg font-bold tracking-wider"
          onClick={() => setShowFeedbackForm(!showFeedbackForm)}
          data-testid={`button-leave-feedback-${trainerId}`}
        >
          <MessageSquare className="h-4 w-4 mr-1" />
          Leave Feedback
        </Button>
      </div>

      <AnimatePresence>
        {showFeedbackForm && (
          <FeedbackForm trainerId={trainerId} onClose={() => setShowFeedbackForm(false)} />
        )}
      </AnimatePresence>

      {feedback && feedback.length > 0 && (
        <div className="mt-4 space-y-3">
          {feedback.slice(0, 3).map((f: any) => (
            <div key={f.id} className="p-3 bg-gray-50 rounded-lg" data-testid={`feedback-item-${f.id}`}>
              <div className="flex items-center gap-2 mb-1">
                <StarRating rating={f.rating} />
                <span className="text-xs text-gray-400">
                  {f.createdAt ? new Date(f.createdAt).toLocaleDateString() : ""}
                </span>
              </div>
              {f.comment && <p className="text-sm text-gray-600">{f.comment}</p>}
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}

export default function Trainers() {
  const [bookingOpenFor, setBookingOpenFor] = useState<number | null>(null);

  const { data: trainers, isLoading } = useQuery({
    queryKey: ["trainers"],
    queryFn: () => fetch("/api/trainers", { credentials: "include" }).then(r => r.json()),
  });

  return (
    <div className="pt-20">
      <div className="bg-gray-50 py-24">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-5xl md:text-7xl font-heading font-bold text-gray-900 mb-6" data-testid="text-trainers-title">Elite Coaches</h1>
          <p className="text-xl text-gray-500 max-w-2xl mx-auto">
            Expert guidance to help you smash your goals.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-24">
        {isLoading ? (
          <div className="grid md:grid-cols-3 gap-12">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white rounded-xl shadow-md overflow-hidden">
                <div className="aspect-[3/4] animate-pulse bg-gray-200" />
                <div className="p-6 text-center space-y-2">
                  <div className="h-6 w-48 animate-pulse bg-gray-200 rounded mx-auto" />
                  <div className="h-4 w-32 animate-pulse bg-gray-200 rounded mx-auto" />
                  <div className="h-4 w-64 animate-pulse bg-gray-200 rounded mx-auto" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-12">
            {trainers?.map((trainer: any) => (
              <motion.div
                key={trainer.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="group bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg hover:-translate-y-1 transition-all"
                data-testid={`card-trainer-${trainer.id}`}
              >
                <div className="relative overflow-hidden aspect-[3/4]">
                  <div className="absolute inset-0 bg-primary/10 opacity-0 group-hover:opacity-100 transition-opacity z-10" />
                  <img
                    src={trainer.image}
                    alt={trainer.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500"
                  />
                  <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/60 via-black/30 to-transparent translate-y-full group-hover:translate-y-0 transition-transform duration-300 z-20">
                    <div className="flex justify-center gap-4">
                      <a href="#" className="text-white hover:text-primary"><Instagram /></a>
                      <a href="#" className="text-white hover:text-primary"><Twitter /></a>
                      <a href="#" className="text-white hover:text-primary"><Linkedin /></a>
                    </div>
                  </div>
                </div>
                <div className="text-center p-6">
                  <h3 className="text-2xl font-heading font-bold text-gray-900 mb-1" data-testid={`text-trainer-name-${trainer.id}`}>{trainer.name}</h3>
                  <p className="text-primary font-bold text-sm tracking-wider mb-4">{trainer.role}</p>
                  <p className="text-gray-500 text-sm leading-relaxed max-w-xs mx-auto mb-4">
                    {trainer.bio}
                  </p>
                  <Button
                    className="w-full font-bold tracking-wider rounded-lg"
                    onClick={() => setBookingOpenFor(bookingOpenFor === trainer.id ? null : trainer.id)}
                    data-testid={`button-book-session-${trainer.id}`}
                  >
                    <Calendar className="h-4 w-4 mr-2" />
                    Book Session
                  </Button>
                </div>
                <AnimatePresence>
                  {bookingOpenFor === trainer.id && (
                    <BookingForm trainerId={trainer.id} onClose={() => setBookingOpenFor(null)} />
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {trainers && trainers.length > 0 && (
        <div className="bg-gray-50 py-24">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-primary font-bold tracking-widest mb-4">REVIEWS</h2>
              <h3 className="text-4xl md:text-5xl font-heading font-bold text-gray-900" data-testid="text-feedback-title">Trainer Feedback</h3>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {trainers.map((trainer: any) => (
                <TrainerFeedbackSection key={trainer.id} trainerId={trainer.id} trainerName={trainer.name} />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
