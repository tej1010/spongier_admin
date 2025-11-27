import StateCard from "../../../ui/stateCard"

const QuizCount = () => {
    const quizCount = [
        { value: 10, label: 'Total Quizzes' },
        { value: 100, label: 'Total Attempts' },
        { value: 8, label: 'Active Quizzes' },
        { value: 2, label: 'Inactive Quizzes' },
    ]

    return (
      <StateCard stats={quizCount} gridCols={"grid-cols-1 md:grid-cols-4"} />
    )
}

export default QuizCount