"""
TF-IDF feature extraction configurations for UPI Scam Shield (Phase 4).
Supports word-only, char-only, and combined word + character n-gram FeatureUnion.
"""
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.pipeline import FeatureUnion


def build_word_tfidf() -> TfidfVectorizer:
    return TfidfVectorizer(
        analyzer="word",
        ngram_range=(1, 2),
        min_df=2,
        max_features=25000,
        sublinear_tf=True,
        token_pattern=r"(?u)<[a-z_]+>|[\w\u0900-\u097F]+",
    )


def build_char_tfidf() -> TfidfVectorizer:
    return TfidfVectorizer(
        analyzer="char_wb",
        ngram_range=(3, 5),
        min_df=3,
        max_features=35000,
        sublinear_tf=True,
    )


def build_combined_tfidf() -> FeatureUnion:
    return FeatureUnion(
        transformer_list=[
            ("word_tfidf", build_word_tfidf()),
            ("char_tfidf", build_char_tfidf()),
        ]
    )


def build_vectorizer(mode: str = "combined"):
    if mode == "word":
        return build_word_tfidf()
    if mode == "char":
        return build_char_tfidf()
    if mode == "combined":
        return build_combined_tfidf()
    raise ValueError(f"Unknown feature mode: {mode}")
