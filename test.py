class Solution:
    def minAnd2ndMin(self, arr):
        smallest = float('inf')
        second_smallest = float('inf')

        for num in arr:
            if num < smallest:
                second_smallest = smallest
                smallest = num
            elif num > smallest and num < second_smallest:
                second_smallest = num

        if second_smallest == float('inf'):
            return [-1]

        return [smallest, second_smallest]